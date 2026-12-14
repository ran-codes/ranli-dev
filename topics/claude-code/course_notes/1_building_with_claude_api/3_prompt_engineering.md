# Section 3:  Prompt Engineering



## 3.1 Prompt Engineering

- There are best practices to make a prompt reurn ebtter output
- In this lesson we will talk through these best practices as well as use the prompt evaluation developed in lesson 2 to quantitative show the improvements as we iterate adding additional best practices to our prompt

![](img/section-3-snip-1__prompt-engineering-loop.png)

This lesson we will us an exmaple

- Goal: Write a prompt that gnerates a 1-day emal planf or an ahtlete base don high, weight, goal and dieteary restrictions
- Generate input dataset  `dataset = evalutor.generate_dataset(task_descirption, promp_input_spec, output_file, num_cases)`
  - this will geernes the inptu dataset 
- Draft Prompt `run_prompt(prompt_inputs){ prompt = f"""input + prompt}`
- Draft evaluator: `evaluator.run_evalut(run_prompt_function, dataset_file, extract_criteria)
- Low score at this: 2 




```
What should this person eat?

- Height: {prompt_inputs["height"]}
- Weight: {prompt_inputs["weight"]}
- Goal: {prompt_inputs["goal"]}
- Dietary restrictions: {prompt_inputs["restrictions"]}
```

## 3.2 Be clear and direct

- clear
  - simple language
  - state what you want explcitly
  - lead prompt wihta  smiple state of modelt ask (leading statements carry weight)
- direct
   - use instructios not quesitons; direct action verbs are good (write, create, generate)
- Prompt wiht improvements score 2-&gt;4


```md
Generate a one-day meal plan for an athlete that meets their dietary restrictions.

- Height: {prompt_inputs["height"]}
- Weight: {prompt_inputs["weight"]}
- Goal: {prompt_inputs["goal"]}
- Dietary restrictions: {prompt_inputs["restrictions"]}
```
