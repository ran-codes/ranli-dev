# Section 1: Accessing Claude with the API

## 1.1 Accessing the API

- Client app -&gt; Server -&gt; Anthropic API
- The second arrow is via HTTP or a language specific SDK and must contain four pieces of information
  - API Key
  - Model
  - Message
  - Max Token (limit of tokens the model can generate as output)
- Anthropic API
  - User input broken down into smaller strings (each of these chunks referred to as a token)
  - tokens can be whole words, part of a word or even a symbol/space - for simplicity's sake you can think of it as a single word
  - Each token is then turned into an embedding (long list of numbers); number based definition of a given word
  - each word in English has its own definition and the correct definition of that word requires the context of the words around it (e.g. quantum computing; quantum - describes individual unit, physics definition)
  - So each embedding needs to contain this context and distills a word down into a single precise definition of that word in context; this process of refining a word into its specific definition embedding, a process called contextualization, is used
  - Last step is generation output layer
    - so one word at a time, probability and randomness
    - after generating each output token it asks if it's done generating
    - checks vs max token parameter
    - End of Sequence token (EOS) is that thing - model uses this as its 'period'
  - The output back to the server contains three pieces of info
    - message - generated text output response for user
    - usage - input + output tokens
    - stop reason - why the model stopped generation
- Once server gets it, it sends it back to the client app where it's displayed on the screen

## 1.2 Getting API Key

- API usage is billed sepparte from Claude plan
- Steps

  

- [x] Go to billing console of claude website add payment method [https://platform.claude.com/spending/billing](https://platform.claude.com/spending/billing)
- [x] Create a Key in [https://platform.claude.com/keys/api-keys](https://platform.claude.com/keys/api-keys)
  - Name 
  - Expires
  - Linked account
  - Scope: workspace vs organization
- [x] Copy key

## 1.3 Making a request

- Steps
  - 1. Open script and install dependiencies calude SDK  secrete loader packge (e.g. dot env)
  - 2. Create .env file (gitignored) and use load it with dot env
  - 3. Create an API client - incldues info like model to use
  - 4. Send a message and get results
- Messages
  -  Anthropic has a `create` function
    - model
    - max tokens
    - messages
  - Messages can be of two tpyes user mesage  (user wrote) or assistant message (calude wrote)
  - Usually for the create function arugemtns we pass ont he user message
  - Output -  The create funciton callr etunes an object conatina emtadat pulust hte response 
  - we usualyl parse the result and print to user `message.content[0].text`

## 1.4 Multi-turn conversation



- Anthropic API and Claude do not store any messages (both user message and assistant message);
- So to have a multi-step conversation that maitnains context or flow between messages there are two thigns we need to do
  - Concept 1: Manually maintian a list of messages in your code
  - Concept 2: provide that list of messages with each followup request
- Example above as mult step
  - Round 1: we send the first message liek above with message 'what is quatumn computing'
  - Round 2: 
    - We add the user and assitna emssages from round 1 into a data list
    - We write our folow user message
    - so the messages for second request we send whole lsit (user 1, assistant 1, user 2)
    - claude will have context of whole conversation to answer
- Implementation
  - Helper functions
    - `add_user_messager(messages, text) -> messages.append(user_message)`
    - `add_assistant_message(messages, text) -> messages.append(assistant_message)`
    - `chat(messages) -> messages = client.messages.create(model, max token, messages = messages); return messages.content[0].text`
  - Steps



```

messages = [ ]

add_user_mesaage(messages, "Define quantcomtpue in one senntes")


answer = chat(messages)
answer

add_assistant_message(answer)
messages

add_user_mesages(messages, "Add one more sentence")

answer = chat(messages)
answer


```

## 1.5 System Prompts

- System prompts are a way to customize how Claude responds to user input
  - E.g. Math tutor
    - input is a math question
      - want reponses to
        - only hints not answer for first answer
        - then walk throuhg solution
      - never want response to
        - give solution immediated
        - tell student to go use a cacualtor
  - This 'tone' instruction can be put into a `create` funciton call in the `system` argument

```python
messages = []
add_user_message(messages, "How do I solve 5x + 2 = 3 for x?")

system_prompt = """
You are a patient math tutor.
Do not directly answer a student's questions.
Guide them to a solution step by step.
"""

client.messages.create(
    model=model,
    messages=messages,
    max_tokens=1000,
    system=system_prompt
)
```

## 1.6 Temperature

- CAVEAT - Claude Version
  - Lesson works with haiku 4.5 and anthorpic packges < version 1. 
  - This is depcreated in Claude 4.7 later models return errors as they dont have `temperature` arguement; to configure how much work claude puts into a response
    - use prompt [https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
    - effort parameter [https://platform.claude.com/docs/en/build-with-claude/effort](https://platform.claude.com/docs/en/build-with-claude/effort)
- Review - Whole claude process
  - Input text is broken up into small chunks/tokens
  - prediction phase for what word phase in repsonse (probabliyes)
  - sample phase (claude samples the problems to genereate output)
- Prediction pobrblies
  - e.g. next wrod has 8 oiptions witha  binomial disbturiton of probably
  - We can contorl the sampling results through `temrpeature`
- **Theory**: `Temperature` paramter effects the probablities (Theory)
  - low temperature there is less noise (the the highest probability gets more value); If temperature is set to `0` the a repsonse will be `deterministic` -  claude will always select the token that has the highest initial probability
  - high temperature - increases the changes that has lower initial porbability; e.g. the lowest proabbly token goes from 0% in `temp = 0` to mauybe 10% in `temp - 1` 
  - low temrpeature = deterministic; high temperature  = more random
- **Practice**: Different temperature for different tasks for example
  - Low temperature (0-0.3)
    - Factual response
    - Coding assistant
    - Data extraction
    - Content Moderation
  - Meidurm Temp (0.4-0.7)
    - sumamrization
    - Educaitonal contnet
    - problem solving
    - creatigve writing with cotnastins
  - High Temp (0.8 - 1.0)
    - brain storming
    - creative writing
    - marketing content
    - Joke generation

```python
def chat(messages, system=None, temperature=1.0):
    params = {
        "model": model,
        "max_tokens": 1000,
        "messages": messages,
        "temperature": temperature
    }
    
    if system:
        params["system"] = system
    
    message = client.messages.create(**params)
    return message.content[0].text
```

## 1.7 Response Streaming

- Standard Repsonse
  - User messages -&gt; Cluade
  - WAIT 10-30seconds for full reponse
  - Then Calude -&gt; user interface
  - BAD UI - pause for 10-30 seconds
- Streaming response
  - User message -&gt; Claude
  - No wait Claude imeediate returns thigns
    - Item 1 - initial repsonse - justa  ping tha tsay server got request
    - Events - pieces of the generates reponse
      - event 1 - uatumn
      - event 2 - computing
      - event 3 - is ...
- Implementation
  - ignore the `chat` function from before
  - we basic
    - list of messages
    - bass to creat fucntion wiht stream True
    - Lets break downt he event

  
- There are many event types but the most improtnat one is `RawContentBlockDeltaEvent` -
  - chunk related ot the latest contetn block that was started 
  - These contain actual text
  - we want to extract text and send to our web App
- Anthropic SDK includes a ergonimic stream functions
  - list of messages
  - add_user_message('prompt')
  - `client.messages.stream` instead of `client.messages.create`
  - 
- Simple imeplemtinaotn

```python
with client.messages.stream(
    model=model,
    max_tokens=1000,
    messages=messages
) as stream:
    for text in stream.text_stream:
        print(text, end="")
```

- We can also get ocmpelte emssae of conversaiton

```python
with client.messages.stream(
    model=model,
    max_tokens=1000,
    messages=messages
) as stream:
    for text in stream.text_stream:
        # Send each chunk to your client
        pass
    
    # Get the complete message for database storage
    final_message = stream.get_final_message()
```

## 1.8 Structured Data

- CAVEAT - Claude Versions
  - lesson works with haiku 4.5 (the modelt he course uses)
  - claude 4.6 reutns JSON impleent  isntead using`structure outputs [https://platform.claude.com/docs/en/build-with-claude/structured-outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)
- How does claude gerneate structured data
- Example the app will generate some JSON like AWS EventBridge Rule
  - click on a button to generate
  - Inptu is types of rule 
  - We want to display only the json int he app  not eh whole response from Claude; user will copy all
- Archeitect
  - we dotn want Claude to be very helpful
  - we jsut want some very paritualr data nd ntohign else
  - This is applciable tostructure data (JSON, bullet lsit of tasks, code)
  - Claude defualtisn to isnterting comemtndaiory (header or feooter) we odnt wantthose!
- Impelmetniaotn - can be done wiht a combinaiton of `stop sequence` with a `pre-filled assistant message`

![](orca-paste-1797260866092-091a4451-394e-47f5-b5f0-acd7049cd534.png)