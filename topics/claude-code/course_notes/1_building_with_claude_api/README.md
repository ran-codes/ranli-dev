# Building with the Claude API



## 1. Organization

- So the course is split into 8 sections with a total of 67 lessons
- Section wise seems like a good unit to segment study sessions
- So anticipate 8 study sessions
- We can organize notes markdowns also by section
- Maybe then use this README as the high level summary sheet we can refer to to review or as a index file
- or we should just compile all notes here - ets try indiicuivdula seciton notes jsut to kep clean then core write her as learning process

## 2. High level

- Section 1: Accessing Claude
  - How to connect
  - What the life cycle on the backend looks like
  - What are core concepts/covab
  - What are the core arguments in a 'call' to Claude
- Section 2: Prompt Evaluation
  - Prompt evaluation is a field of agentic engineering where we quantitatively and robusts test how well a prompt produces effect output
  - There are a few major steps
    - Draft prompt (e.g. \`Do a task)
    - generate Test dataset of test cases for the prompt (e.g. task)
    - For each case generate output by feeding prompt +  test case in to claude
    - For each output score it (human, model, code)
    - Summarize the output scores
    - Iterate on draft and reapet comapre wiht rpeivous versions
- Section 3: Prompt Engineering
  - Prompt engineering is the iterative process of improving the output quality of a prompt
  - There are many steps
    - Draft initial prompt
    - Generate input/test dataset
    - Get initial results (test data + prompt -&gt; Claude)
    - Grade initial results to generate quantitive metric/signal
    - Apply prompt engineering best practices to prompt then repeat and iterate
  - Prompt Eval can beheavy wiehgt open soruce or commercial options or just DIY script. Pick as appropriate for use case
  - Prompt Engineering best practices include
    - Be clear and direct
    - Be specific (guidelines and steps
    - Use XML to give structure to large prompts
    - Give examples (good for edge cases)
- Section 4: Tool use with Claude
  - 

