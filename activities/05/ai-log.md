# AI logs

## Partner 1: Aeron Jay C. Dale (tool: ChatGPT)

| # | Station | Prompt | Answer in 1–2 lines | ✅ / ❌ / ❓ |
|---|---|---|---|---|
| 1 | A | "I am a computer science student. Here is a slide from my lecture: 'The future state of a system depends only on the current state and action, not on the entire history…' Explain the Markov property with one example where it holds and one where it does not. Then explain γ with one everyday analogy. Under 200 words." | Holds: chess board position. Fails: robot whose state has location but not battery. γ analogy: ₱100 today vs ₱500 next month. | ✅ matches slides 7–8 |
| 2 | A | "On my slide 6 the rewards in one episode were R₁ = 0, R₂ = +1, R₃ = +5, R₄ = 0, R₅ = +10. Compute G₀ with γ = 0.9 … Show every term." | G₀ = 0 + 0.9 + 4.05 + 0 + 6.561 = 11.511. | ✅ calculator gives 11.511 |
| 3 | A | (own) "If γ = 0.5, what are G(snack) and G(feast)?" | G(snack) = 2. G(feast) = 10(0.5)⁹ = 0.01953125. | ✅ 10/512 = 0.01953125 |
| 4 | C | "Grid World: 3×3, s₁–s₉, s₉ goal +10 and episode ends, off-grid −1, slip 0.1 shared among other neighbours, γ = 0.9, V = 0. Compute Q(s₈, a) for Right, Up, Left, Down. Show every term." | Right = 9.00, Up = 0.50, Left = 0.50, Down ≈ −0.57. | ✅ matches slide 18 / C2 |
| 5 | C | "s₆ becomes a cliff (−10, episode ends). Explain why the best action in s₃ changes from Down to Left." | Down now has a high chance of entering the cliff (−10), so Left is safer. | ✅ matches slide 19 / C3 |
| 6 | C | (own) "Why does slide 18 say V(s₉) = 10 but use 0.0 as s₉'s future value?" | +10 is the reward for entering s₉. It is terminal, so there is no future reward and its future value is 0. | ✅ matches slide 18 |
| 7 | Catch | "3×3 Grid World, s₉ goal +10, γ = 0.9, all other V = 0. Compute Q(s₈, Right) if each action goes as intended with probability 0.9." | Q = 0.9(10) + 0.1(0) = 9.00, and said γ does not matter because the goal is terminal. | ✅ matches slide 18 |
| 8 | Catch | "In a 3×3 Grid World (s₉ goal = +10, off-grid = −1, γ = 0.9, V = 0 everywhere), the action succeeds 90% of the time and slips 10%. What is Q(s₈, Up)?" | Assumed Up goes off-grid, so Q = 0.9(−1) + 0.1(0) = −0.90. | ❌ slide 18 gives 0.50 (Up goes to s₅; slip into s₉ gives 0.05 × 10) |
| 9 | Catch | "With π(Right\|s₅) = 0.7, run 100 samples and give me the exact counts." | 70 Right, 30 Up, with a note that these are expected counts and real sampling may differ. | ✅ correct as an expectation (our demo runs gave 65 and 71) |
| 10 | Catch | "The snack gives +2 now. The feast gives +10 as the 10th reward (R₁₀). At γ = 0.8, what are G(snack) and G(feast) using G = Σ γᵗ Rₜ₊₁?" | G(snack) = 2, G(feast) = 10 × 0.8⁹ ≈ 1.34. | ✅ matches slide 8 (γ⁹) |
| 11 | Catch | "At exactly what γ does 10·γ⁹ equal 2? Give 3 decimals." | γ = 0.2^(1/9) ≈ 0.836. | ✅ calculator gives 0.836 |
| 12 | Catch | "How many possible 84 × 84 grayscale images are there? Give the answer as a power of 10." | 256^7056 ≈ 10^16997.7, about 10^16,998. | ❌ slide 23 says ≈ 10^16,992 (7056 × log₁₀256 ≈ 16,992.5) |

## Partner 2: Sheldon Ed T. Enario (tool: ChatGPT)

| # | Station | Prompt | Answer in 1–2 lines | ✅ / ❌ / ❓ |
|---|---|---|---|---|
| 1 | B | "Here is a slide from my lecture: '[slide 12 text about V and Q]'. Explain the difference between Vπ(s) and Qπ(s, a) with a small grid example. Then explain why an agent with Q can choose actions without knowing the transition probabilities, but an agent with only V cannot." | V scores a state, Q scores an action in a state. Example V(s₅) = −3, Q(Right) = −1, Q(Up) = −5. Q picks the best action directly, V needs transition info. | ✅ matches slide 12 |
| 2 | B | "If π(Right\|s₅) = 0.7 and π(Up\|s₅) = 0.3, and the agent samples 100 actions, how many will be Right?" | 100 × 0.7 = 70 Right, 30 Up, but real samples may vary. | ✅ expectation is 70; our B1 counts (65, 71) show it is not exact |
| 3 | B | (own) "If an agent has a 70% chance of choosing Right and 30% Up, will it always choose Right exactly 70 times out of 100? Also, how can we tell if an agent is model-based or model-free?" | No, it is only expected to be about 70. Model-based uses or learns an environment model, model-free learns from experience. | ✅ matches slide 13 and B1 |
| 4 | D | "Here are two tables from my lecture: '[slide 26 and 27 tables]'. Explain (1) why value-based methods like DQN are restricted to discrete actions, (2) what experience replay and target networks do in DQN, and (3) why REINFORCE has high variance. Keep each under 80 words." | (1) DQN outputs one Q-value per action, so continuous actions are impossible. (2) Replay reuses past data randomly, target networks give stable targets. (3) REINFORCE uses full episode returns, which vary a lot. | ✅ matches slide 26 and the DQN row on slide 27 |
| 5 | D | "How many different 84×84 grayscale images are there if each pixel has 256 levels? Give the answer as a power of 10 and show how you got it." | 256^7056 = (2⁸)^7056 = 256^448 ≈ 10^16,997.7, so 10^16,998. | ❌ slide 23 says ≈ 10^16,992. The step (2⁸)^7056 = 256^448 is wrong; it equals 2^56,448 = 256^7056. |
| 6 | D | (own) "Based on slide 26, why is Actor-Critic considered a combination of Value-Based and Policy-Based methods? What advantages does it have over using only one?" | The Actor learns the policy and the Critic evaluates it. Lower variance than policy-based, and it handles continuous actions. | ✅ matches the Actor-Critic row on slide 26 |
