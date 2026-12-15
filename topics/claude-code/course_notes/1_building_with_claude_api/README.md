# Building with the Claude API



## 1. Organization

- So the course is split into 8 sections with a total of 67 lessons
- Section wise seems like a good unit to segment study sessions
- So anticipate 8 study sessions
- We can organize notes markdowns also by section
- Maybe then use this README as the high level summary sheet we can refer to to review or as an index file
- or we should just compile all notes here - let's try individual section notes just to keep clean then core write here as learning process

## 2. High level

- Section 1: Accessing Claude
  - How to connect
  - What the life cycle on the backend looks like
  - What are core concepts/vocab
  - What are the core arguments in a 'call' to Claude
- Section 2: Prompt Evaluation
  - Prompt evaluation is a field of agentic engineering where we quantitatively and robustly test how well a prompt produces effective output
  - There are a few major steps
    - Draft prompt (e.g. `Do a task`)
    - generate Test dataset of test cases for the prompt (e.g. task)
    - For each case generate output by feeding prompt + test case into Claude
    - For each output score it (human, model, code)
    - Summarize the output scores
    - Iterate on draft and repeat, compare with previous versions
- Section 3: Prompt Engineering
  - Prompt engineering is the iterative process of improving the output quality of a prompt
  - There are many steps
    - Draft initial prompt
    - Generate input/test dataset
    - Get initial results (test data + prompt -&gt; Claude)
    - Grade initial results to generate quantitative metric/signal
    - Apply prompt engineering best practices to prompt then repeat and iterate
  - Prompt Eval can be heavyweight open source or commercial options or just DIY script. Pick as appropriate for use case
  - Prompt Engineering best practices include
    - Be clear and direct
    - Be specific (guidelines and steps)
    - Use XML to give structure to large prompts
    - Give examples (good for edge cases)
- Section 4: Tool use with Claude
  - Claude only has access to knowledge it was trained on
  - Giving it tools to access new information or interact with other systems greatly expands its potential
  - Custom tools can be implemented by
    - tool function - define the python code that the tool will do
    - tool schema - the metadata about the tool in JSON Schema
    - Call Claude with user message and tool-schema
    - Claude will return a new block called ToolUseBlock which, if it decides to use a tool, will ask you with this block
    - You call the tool on your server then send it back via ToolResultBlock
    - Tool usage is a core feature we need to implement in multi-turn and multi-tool conversation harnesses
    - If you want streaming for within tool calls you can use the fine grained tool calling configuration (just server needs to be robust to invalid JSON as this config turns JSON validation off)
  - There are two built-in tools
    - text editing tool 
      - Tool schema built in but you need to own the implementation
      - you need to have the right pointer schema
    - Web search tool
      - Both tool schema and implementation native to Claude
      - You still need to have the right pointer schema
  - Section 5: RAG and Agentic Search
    - 

