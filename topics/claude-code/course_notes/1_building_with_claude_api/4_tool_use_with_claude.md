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

- We we will now call claud ewiht user message + tool schema
- this is included in the tools arugemt of `client.message.create()` 
- In the assistant message reply there are multiple peices of conent now
  - Text Block "I can help you ... let me find that info for you"
  - ToolUse Block: informaiton for the user/sever asking it to make a tool call wiht arugemtns and what tool
- Both these blocks need to be appended to the 'conversation' that is passed back and forth with Claude

![](orca-paste-1797346281904-b20bd9c9-b14e-4959-b113-b8596ce6241e.png)