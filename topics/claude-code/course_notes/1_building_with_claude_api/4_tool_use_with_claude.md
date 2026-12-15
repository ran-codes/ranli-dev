# 4. Tool Use with Claude



## 4.1 Introducing tool use

- Claude by default only has the information it was trained on; meaning it does not have information on the outside world
- Tools are how Claude can interact with the outside world
- The simple process is shown below
  - User/Server: Ask a question, include instructions on how to get extra data
  - Claude: Ask for extra data, providing specific details on what is needed
  - User/Server: Respond with extra requested data
  - Claude: provide final response, augmented by extra data

![](img/section-4-snip-1__tool-use-flow.png)



## 4.2 Project Overview

- Goal for Tool Use Project
  - Small project to learn
  - Goal: teach Claude to set reminders
  - This will require 3-4 custom tools
- Why is it hard?
  - Claude does not know exact time/date (e.g. 24 hours from now)
  - Claude doesn't handle time based addition well
  - Claude doesn't know how to set a reminder
- Tools we need
  - Get the current date time
  - Add duration to date time
  - Set a reminder tool



## 4.3 Step 1: Write a Tool Function

- Orientation
  - Similar jupyter notebook as above 
  - Added a Tools and Schema section
- Step 1: Write a tool function
  - plain python function executed by Claude
  - best practices
    - well-named, descriptive arguments
    - Input validation
    - Return meaningful errors



```python
from datetime import datetime

def get_current_datetime(date_format="%Y-%m-%d %H:%M:%S"):
    if not date_format:
        raise ValueError("date_format cannot be empty")
    return datetime.now().strftime(date_format)
```

## 4.4 Step 2:Tool Schemas

- JSON Schema spec to describe function to Claude
  - helps Claude understand arguments
  - JSON Schema is not an LLM thing - commonly used for data validation (many tools available to help generate this). It's a data validation specification
  - Has two sections
    - Name/description
      - name of tool
      - Description of tool
    - key of `input_schema` which contains a dictionary\\
      - describes arguments of function
  - Best practice
    - explain what tool does (3-4 sentences)
    - provide super detailed descriptions of properties
- trick
  - paste tool function into Claude and ask it to write valid JSON Schema following best practices + please include tool function use docs from Claude
  - then paste below the tool function

```python
from anthropic.types import ToolParam

def get_current_datetime(date_format="%Y-%m-%d %H:%M:%S"):
    if not date_format:
        raise ValueError("date_format cannot be empty")
    return datetime.now().strftime(date_format)

get_current_datetime_schema = ToolParam({
    "name": "get_current_datetime",
    "description": "Returns the current date and time formatted according to the specified format",
    "input_schema": {
        "type": "object",
        "properties": {
            "date_format": {
                "type": "string",
                "description": "A string specifying the format of the returned datetime. Uses Python's strftime format codes.",
                "default": "%Y-%m-%d %H:%M:%S"
            }
        },
        "required": []
    }
})


```



## 4.5 Handling message blocks

- We will now call Claude with user message + tool schema
- this is included in the tools argument of `client.message.create()` 
- In the assistant message reply there are multiple pieces of content now
  - Text Block "I can help you ... let me find that info for you"
  - ToolUse Block: information for the user/server asking it to make a tool call with arguments and what tool
- Both these blocks need to be appended to the 'conversation' that is passed back and forth with Claude

![](img/section-4-snip-2__tool-message-blocks.png)



## 4.6 Step 5 - Sending tool results back to Claude

- Assistant Message
  - We run the tool that Claude requested to run in the ToolUseBlock
- User computation
  - We feed in the `ToolUseBlock` parsed into our Tool function
- User Message
  - We return the results via a `Tool Result Block`
    - provenance to `ToolUseBlock` via `tool_use_id`
    - contains the results of function call

![](img/section-4-snip-3__tool-result-flow.png)

## 4.7 Multi-turn conversations with tools

- we wired a single tool already; here we introduce how to integrate multiple tools into multi-step conversations
- Conversations with tools (while loop)
  - provide initial list of messages
  - Feed message into Claude
    - If Claude isn't asking for a tool then we have final answer
    - If Claude wants to use a tool - we run tool, put results into user message and run again
- Refactor Steps
  - Upgrade `add_user_message` and `add_assistant_message` to handle multiple message blocks
    - utilize Anthropic SDK - `Message` object
  - Allow `chat` to receive a list of tools. Also, return the full generated message, not text
  - Add a `text_from_message` function to extract all text from text blocks from a message
  - Add support for multiple tool calls in a conversation (next lesson)

![](img/section-4-snip-4__multi-turn-tool-calls.png)



## 4.8 implementing multiple turns

- Orientation
  - This is last upgrade we need which is support conversations with multiple tool calls
  - Conversations with tools (while loop)
    - provide initial list of messages
    - Feed message into Claude
      - If Claude isn't asking for a tool then we have final answer
      - If Claude wants to use a tool - we run tool, put results into user message and run again
  - This lesson we will address the red section and turn it from pseudo code into code

![](orca-paste-1797347466075-20b26531-0ff3-48c8-a205-86de220228cf.png)

- Implementation primer
  - Assistant message returns a field called `stop reason` and the value if it is `tool_use` indicates that Claude wants to use a tool
- Implementation
  - `run_conversation` which is the while loop implemented
  - While true
    - get response from Claude
    - check if response is not tool-use then we end
    - if its response is stopped for tool-use
      - `run_tool()` - takes a Tool Use Block and runs the appropriate tool and returns results 
      - `run_tools()` - takes a list of ToolUseBlocks, iteratively runs run_tool for each and compiles results into a single output block

## 4.9 Using Multiple Tools

- This is just implementation lesson
- just adding the other two tools to `run_tool` 
- Most work done in the scaffolding above - adding tools is easy

## 4.10 Fine grained tool calling (Tool calling + Streaming)

- So with tool calling we want to improve UX for streaming so the process is not blocky or not transparent
- Implementation - be able to handle tool calling event
  - we need to update our `run_conversation()` function to be able to handle various chunk types from streaming
  - extend from `text` to include to handle `input_json`
- Particular Feature Covered Optional - **Fine grained tool calling**
  - Tool call - there is still delay between tool call is done
  - There is a feature which allows within Tool call streaming so there is more real time
- Context - Default tool calling
  - so the Anthropic API gets the ToolCall request
  - it then starts working and will generate output JSON
  - essentially there is a buffering step where Claude will wait until a full level of a JSON is complete then runs JSON validation then returns
  - so the time gap or buffer is cause by the 'wait for JSON to validate' then send back
- Fine grain tool calling
  - is a tool calling configuration you can set where this buffer segment where Claude is generating JSON and then validates then sends - the validation is turned off
  - So Claude can send in real time the chunks of JSON that is being generated
  - Implications - code on server NEEDS TO HAVE INVALID JSON ERROR VALIDATION

## 4.11 The text edit tool

- orientation
  - Claude by default has a `text editor tool` (anything you can do in text editor)
  - allows it to act like a software engineer
  - Only the json schema part is built into claude (vs the tool function itself)
  - we still have to add a def function for this e.g. create-new-file
- Implementation
  - Write the tool function - implement in the jupyter notebook that includes a class with methods
  - we need to add a tool schema specific to what model (just some overhead that's required) this is the points so a few parameters 
    - type and name (specific to model)

## 4.12 Web search tool

- web tool
  - Another built in tool
  - We do not need to provide implementation; both the schema and the function are completely built into Claude
  - the only thing we need to provide is a tool schema pointer (model) type and name - so a few parameters (specific to model)
- Response
  - text block - Claude decides to use web search
  - server tool use block
  - web search tool results block - one per result
  - text block - answer with citation
- as a developer we can choose how to 'present' the responses like citations and stuff. rich information we choose how to display it

---

# Appendix

- Placeholder