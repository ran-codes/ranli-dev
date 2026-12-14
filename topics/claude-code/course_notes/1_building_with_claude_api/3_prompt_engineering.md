# Section 3:  Prompt Engineering



## 3.1 Prompt Engineering

- There are best practices to make a prompt reurn ebtter output
- In this lesson we will talk through these best practices as well as use the prompt evaluation developed in lesson 2 to quantitative show the improvements as we iterate adding additional best practices to our prompt

![](img/section-3-snip-1__prompt-engineering-loop.png)

This lesson we will us an exmaple

- Goal: Write a prompt that gnerates a 1-day emal planf or an ahtlete base don high, weight, goal and dieteary restrictions
- Generate input dataset  \`dataset = evalutor.generate_dataset(task_descirption, promp_input_spec, output_file, num_cases)\`
  - this will geernes the inptu dataset

  
- Draft Prompt `run_prompt(prompt_inputs){ prompt = f"""input + prompt}`
- Draft evaluator: \`evaluator.run_evalut(run_prompt_function, dataset_file, extract_criteria)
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

## 3.3 Be specific

- Provide a lsit of guidelines or steps to direct the model
- Guidleines (almost AWLWAYS)
  - lsit of quatlislt that outputs houdl have
- Steps (implemnt for compelx workflows)
  - steps that hte mode sohuld follow
- prompt with improvment score 4-&gt;7

```md
Generate a one-day meal plan for an athlete that meets their dietary restrictions.

- Height: {prompt_inputs["height"]}
- Weight: {prompt_inputs["weight"]}
- Goal: {prompt_inputs["goal"]}
- Dietary restrictions: {prompt_inputs["restrictions"]}

Guidelines:
1. Include accurate daily calorie amount
2. Show protein, fat, and carb amounts
3. Specify when to eat each meal
4. Use only foods that fit restrictions
5. List all portion sizes in grams
6. Keep budget-friendly if mentioned
```

## 3.4 XML Tags

- When rpompts have a lot of moving parts my code docs code or chunsk that have clear roles its useful to use XML tags to outline and organize th prompt so Claude can understand



![](img/section-3-snip-2__xml-tags-structure.png)

- Applied to our example: score 7 -&gt; 7.9

```md
Generate a one-day meal plan for an athlete that meets their dietary restrictions.

<athlete_information>
- Height: {prompt_inputs["height"]}
- Weight: {prompt_inputs["weight"]}
- Goal: {prompt_inputs["goal"]}
- Dietary restrictions: {prompt_inputs["restrictions"]}
</athlete_information>

Guidelines:
1. Include accurate daily calorie amount
2. Show protein, fat, and carb amounts
3. Specify when to eat each meal
4. Use only foods that fit restrictions
5. List all portion sizes in grams
6. Keep budget-friendly if mentioned
```



## 3.5 Providing Examples

- Providing Examples
  - useful for capturing corner cases or complex output formats
  - "One Shot" provide a single example
  - "Multi shot" provide multiple examples
  - Should combing with XML tags for structure
- Tips
  - Includ ewht idela otuput a reasons setion as this helps claude undrestand why someithing is deal
- Example 7.8 -&gt; 7.96

```md
Here is an example with a sample input and an ideal output:
<sample_input>
height: 170
weight: 70
goal: Maintain fitness and improve cholesterol levels
restrictions: High cholesterol
</sample_input>
<ideal_output>
Here is a one-day meal plan for an athlete aiming to maintain fitness and improve cholesterol levels:

*   **Calorie Target:** Approximately 2500 calories
*   **Macronutrient Breakdown:** Protein (140g), Fat (70g), Carbs (340g)

**Meal Plan:**

*   **Breakfast (7:00 AM):** Oatmeal (80g dry weight) with berries (100g) and walnuts (15g). Skim milk (240 …
    *   Protein: 15g, Fat: 15g, Carbs: 60g
*   **Mid-Morning Snack (10:00 AM):** Apple (150g) with almond butter (30g).
    *   Protein: 7g, Fat: 18g, Carbs: 25g
*   **Lunch (1:00 PM):** Grilled chicken breast (120g) salad with mixed greens (150g), cucumber (50g), toma …
    *   Protein: 40g, Fat: 15g, Carbs: 70g
*   **Afternoon Snack (4:00 PM):** Greek yogurt (170g, non-fat) with a banana (120g).
    *   Protein: 20g, Fat: 0g, Carbs: 40g
*   **Dinner (7:00 PM):** Baked salmon (140g) with steamed broccoli (200g) and quinoa (75g dry weight).
    *   Protein: 40g, Fat: 20g, Carbs: 80g
*   **Evening Snack (9:00 PM):** Small handful of almonds (20g).
    *   Protein: 8g, Fat: 12g, Carbs: 15g
</ideal_output>
<ideal_output_reasoning>
This exmpale meal mpal si wel sturuct rpovides ileta iformaitno.....
</ideal_output_reasoning>
```
