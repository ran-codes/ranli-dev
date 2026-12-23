# Section 2:  Prompt Evaluation



## 2.1 Prompt Evaluation

- We learned in Section 1 how to access Claude
- here we will focus on how to get the best pssible outputs from claude based on two concepts
  - Prompt engineering - how to improve **user messages**
    - Multi-shot prompting
    - structure with XML tags.
    - ETC...
  - Prompt evaluation - automated testing to **measure** via object metric how well user prompts work
    - compare against expected answers
    - Compare different versinos of prompst
    - review ouputs for eerrors
- This Section focuses on Prompt evaluation - three options (as seen below - but only one is right for produciton app prompts)

![](img/section-2-snip-1__prompt-testing-options.png)

## 2.2 A typical eval workflow

- Caveat
  - There are many ways to build eval pipelines
  - There are many open source and commercial options to implement eval pipelines
  - Here we jsut build a typical one from scratch for teaching of the concepts within eval pipelines
    - help understand workflow works
    - teach you don't need heavy weight evals; you can start small (diy notebook) vs a full framework as needed

1. initial prompt draft
   - `prompt = Please answer the user's questions`
2. Evaluation Dataset
   - list of 'questions' to test wiht the prompt (e.g. `What is 2+2`)
3. Feed Through claude
   - Each record in teh dataset feed `{prompt} + {question}` to claude
   - Get a answer
4. Feed throuhg a Grader
   - Feed ach answe rinto a grader (we will disucss this in detail in another lesson) to get a nuemric score
   - get a sumarry score (e.g. avg score) of how prompt performed
5. Change prompt and repeat
   - iterate as needed and repeat

![](img/section-2-snip-2__eval-workflow.png)

## 2.3 Generating test datasets

- Write prompt
- then use  faster model liek haiku to generate a test dataset
- present some pyhton go to call haiku to generate  a json with some data in it (3 questions)

## 2.4 Running the eval

- helpers
  - `run_prompt(test_case)` 
  - `run_test_case(test_case)`
    - contains run_prompt()
    - scoring
    - returns results
  - `run_eval(dataset)`
    - maps thorough dataset
    - ocmpile rsults

![](img/section-2-snip-3__grader-scores.png)



## 2.5 Model based Grading

- Usually returns a numeric signal  0-10
- Grader types
  - Code
    - programatic evlaute results
    - check things that can be coded for
    - must return a signal 
  - Model
    - Ask a model to assigna  score to the output
    - Tremendous flexibility
  - Human
    - Ask human to assign a score or compare two versions
    - Useful for
      - generla repsons quality
      - UX
      - Comprensiveness, depth, concise
- Evaluation Criteria
  - What are the 'indicators' of a good or bad output?
  - For this examples we can use these three cirteria 
    - Code Grader
      - format (py, json, regex) - no commentary
      - Valid syntax of the format
    - Model Grader
      - Task following - addressed model task withotu major code bugs
- Implementation Notes
  - Model grade
    - helper funciton `grde_by_model(test_case, output)`
      - includes a hard coded `eval_prompt` in this function
      - Response wiht JSON sohuld include shape of output to include text `strnengths` , `weaknessess` , `reasoning` in addito to `score` because wiht only score modles reuslts are nota ss cuut and tend to center around 6 without reasons

  

## 2.6 Code based grading

- Code grader  has simalir alyout to the model grading but instead of calling an API we write code to do the validation
- major steps
  - smialir format jsut code your logic

 