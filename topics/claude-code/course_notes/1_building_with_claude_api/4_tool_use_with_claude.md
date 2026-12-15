# 4. Tool Use with Claude



## 4.1 Introducing tool use

- Claude by default on has hte informaitno it was trained from; meaning it does not have informatino ont he outside world
- Tools are how Claude can interact wiht the outside world
- The simple process is shown below
  - User/Server: Ask a quesiton include instricitons on who to get extra data
  - Claude: Ask for etra data provding speicfic daetials on waht si needed
  - User/Server: Respond with extract reequetsed data
  - Claude: provide final response, augemtned by extra data

![](img/section-4-snip-1__tool-use-flow.png)



## 4.2 Project Overview

- Goal for Toll Use Project
  - Small project to learn
  - Goal: teach Claude to set reminders
  - This will require 3-4 custom tools

- Why is hard?
  - Claude doe snot exaact time/date (e.g. 24 hours from now)
  - Claude doens handle time based addition well
  - Claude doesnt know how to et a remintder
- Tools we need
  - Get the current date time
  - Add duraiton to date time
  - Set a reminder tool



## 4.3 Tool Function

- 