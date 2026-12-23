# 5. RAG and Agentic Search



## 5.1 Introducing Retrieval Augmented Generation

- Long docuemnt
- Option 1 - copy text fully into prompt
  - POssibly not best option
    - Context window limit
    - More text in prompt means claude get sslightly lesseffective with very long prompts
    - Larger prompts cost more to process
    - take longer
  - But may sometiems work
- Option 2 - Break docuemtn int he chunks then put chunks relevant to user quetsions in the prompt
  - upsides
    - more focus content/context
    - scales to huge doucemtns
    - faster, less cost
  - downside - more complexity
    - requires pre-prorcessing
    - needs some searching mechanism to find 'erelvent'
    - inlude chunsk might be missing somethings
    - many ways to chunk - what is the best
- Option 2 is RAG

## 5.2 Text chunking strategies

- Step 1:  Chunk source document
  - More complex steps
  - how we chunk effects quality of RAG results
- Chunking Strategies (3 main ones)
  - Size Based
    - just divide into strings of equal length
  - Structure based
  - Semantic based
- Size based chunking
  - E.g. our source documents has 325 characters we could get 3 chunks
  - Pros
    - Easy to implement
  - Cons
    - Cut off text
    - Each chunk lacks context
  - Mitgations
    - Overlap stratedy , but incldue a little overlap (+ or -  50 hcaracters)
      - cons - has duplciated text but
      - pros -  alittle more conext
- Structure based
  - Divide test because on structure (paragraph ... etc)
    - easy with markdown
  - Cons
    - Often docuemtns dont have structure syntax (markdown)
    - so very hard to impleent when ehre ar eno gaurentees that docuemnts have 'strucuture syntax'
- Semantic base chunking
  - Divide text into groups of related sentences of sections
  - Cons
    - require undestanding of individual sentiveis
    - Comptuational epxensive but more relevant chunks
- These are not hte only omptions... there are almost infite awy sto comobing or impleito other strategies
- 