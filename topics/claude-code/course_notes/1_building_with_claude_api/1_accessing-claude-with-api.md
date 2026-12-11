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