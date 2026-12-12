# Ask, Verify, Teach: Deep RL

Pair number: Not provided · Partner 1: Aeron Jay C. Dale (student ID: 2023-0795, ChatGPT) · Partner 2: Sheldon Ed T. Enario (student ID: 2023-1838, ChatGPT)

## Warm-up (each partner, before comparing)

**Partner 1 (Aeron)**
- W1: The RL agent learns by trial and error. It gets feedback on its actions, either a reward or a penalty.
- W2: γ ≈ 0.83
- W3: I would take the longer path through the middle, because it is safer than walking next to a cliff.

**Partner 2 (Sheldon)**
- W1: Reinforcement learning learns through interaction and feedback.
- W2: γ ≈ 0.90
- W3: I would walk through the middle, because there is a lower chance to slip near a cliff, so it is safer.

---

## Station A (Partner 1: Aeron). The RL problem

**Explore (no AI)**
- **A1 (slide 5):** The robot first reached the trophy in episode 6. It reached the trophy in 10 of the last 10 after 23 episodes. Its final route takes 16 steps.
- **A2 (slide 6):** Trajectory: S₀, A₀, R₁, S₁, A₁, R₂, S₂, A₂, R₃, S₃, A₃, R₄, S₄, A₄, R₅, S₅, with rewards R₁ = 0, R₂ = +1, R₃ = +5, R₄ = 0, R₅ = +10. Total reward = 0 + 1 + 5 + 0 + 10 = 16.
- **A3 (slide 8):** The agent switches from Feast later to Snack now at γ ≈ 0.83 (exactly 0.2^(1/9) ≈ 0.836).

| γ | G(snack) = 2 × γ⁰ | G(feast) = 10 × γ⁹ |
|---|---|---|
| 0.8 | 2.00 | 10 × 0.134 = 1.34 |
| 0.9 | 2.00 | 10 × 0.387 = 3.87 |

**Verify (each checkable AI answer)**
- ✅ **Markov property + γ analogy.** The chess example (the board position is enough) and the robot-without-battery example (the state is missing information) match the Markov idea on slide 7. "High γ values the future more, low γ values the present more" matches slide 8: at γ = 0.8 the snack wins, at γ = 0.9 the feast wins.
- ✅ **Return G₀ with γ = 0.9.** Checked term by term: 0 + 0.9(1) + 0.81(5) + 0.729(0) + 0.6561(10) = 0 + 0.9 + 4.05 + 0 + 6.561 = **11.511**. This matches the AI.
- ✅ **G(snack) and G(feast) at γ = 0.5** (our own prompt). G(snack) = 2 × 0.5⁰ = 2. G(feast) = 10 × 0.5⁹ = 10/512 = 0.01953125. Calculator agrees.
- ✅ **Trial and error.** In the slide 5 demo the robot wandered at first, first reached the trophy in episode 6, and reached it every time by episode 23. This is consistent with learning from reward feedback by repeated attempts.

**Summary (3 bullets)**
- RL is an agent learning by trying actions in an environment and getting rewards or penalties. Nobody gives it the right answer.
- The Markov property means the current state is enough to predict what happens next, without the whole history. The return Gₜ is the discounted sum of future rewards.
- The discount factor γ decides how much future rewards count. A small γ makes the agent take the snack now, and a large γ makes it wait for the feast.

**Quiz question for Partner 2:** If the snack gives +2 now and the feast gives +10 after 9 steps, which one has the higher return when γ = 0.5?

---

## Station B (Partner 2: Sheldon). Agent components

**Explore (no AI)**
- **B1 (slide 11):** Deterministic policy: 100 Right. Stochastic policy with π(Right | s₅) = 0.7, first 100 samples: **65 Right, 35 Up**. Second 100 samples: **71 Right, 29 Up** (the demo's running total was 136 Right / 64 Up).
- **B2 (slide 11):** At 0.5 the Right and Up arrows are the same width. At 1.0 the Up arrow disappears and the Right arrow becomes large.
- **B3 (slide 12):** The cell next to the trophy has value −1. The start cell has value −7. A value of −8 means the cell is 8 steps from the trophy (each step costs −1).

**Verify (each checkable AI answer)**
- ✅ **Vπ(s) vs Qπ(s, a).** V says how good a state is, and Q says how good a specific action in a state is. This matches slide 12. The AI's example (V(s₅) = −3, Q(Right) = −1, Q(Up) = −5) is consistent only if the policy is 50/50, which is fine for an illustration.
- ✅ **Why Q can choose actions without transition probabilities, but V cannot.** With Q the agent just takes the action with the highest Q. With only V it needs to know which next state each action leads to. This matches slide 12.
- ✅ **"How many Right out of 100 with π(Right) = 0.7?"** The AI said 70 and added that it is only expected, and real samples vary. Our counts (65 and 71) confirm it is *about* 70, not exactly 70.
- ✅ **Own prompt: will it always pick Right exactly 70 times, and how do we tell model-based from model-free?** No, it varies (see B1). Model-based uses or learns a model of the environment (next state and reward) to plan. Model-free learns directly from experience by trial and error. This matches slide 13.

**Summary (3 bullets)**
- A policy is the agent's rule for choosing actions. A deterministic policy always picks the same action in a state, and a stochastic policy picks by probability, so 100 samples only come out *about* 70/30.
- V(s) scores a state and Q(s, a) scores an action in a state. With Q the agent can pick the best action directly.
- Model-based RL uses or learns a model of the environment to plan. Model-free RL learns straight from trial and error.

**Quiz question for Partner 1:** What is the difference between Model-Based RL and Model-Free RL?

---

## Station C (Partner 1: Aeron). Grid World by hand

**Explore (no AI)**
- **C1 (slide 16):** From s₈ trying Right 100 times, 93 went as intended. From s₃ trying Right 100 times, the average reward was −0.93. It is negative because s₃ is a corner, so about 90% of the time Right hits the edge and gives −1 (the 10% slips go to other squares with reward 0).
- **C2 (slide 18):** Q(s₈, ·): Right = 9.00, Up = 0.50, Left = 0.50, Down = −0.57.
- **C3 (slide 19):** γ = 0.9, slip 10%: V(s₁) = 6.96, V(s₅) = 8.68, V(s₈) = 9.78. With "s₆ is a cliff" ticked: V(s₃) = 4.67 and the arrow in s₃ is Left.

**Verify (each checkable AI answer)**
- ✅ **Q(s₈, a) with every V = 0.** AI gave Right = 9.00, Up = 0.50, Left = 0.50, Down ≈ −0.57. All four match C2 and slide 18. Check by hand: Right = 0.9 × 10 = 9. Up = 0.05 × 10 (slip into s₉) = 0.5. Left = 0.5. Down = 0.9 × (−1) + (0.1/3) × 10 = −0.9 + 0.33 = −0.57.
- ✅ **Cliff at s₆: why s₃'s best action changes from Down to Left.** Down from s₃ enters s₆ with 90% probability, so it risks −10. Left avoids it. This matches slide 19 and our C3 result (arrow Left, V(s₃) = 4.67).
- ✅ **Why V(s₉) = 10 on the slide but 0.0 is used as s₉'s future value** (our own prompt). The +10 is the reward for entering s₉. s₉ is terminal, so nothing is collected afterward and the future-value term is 0. Slide 18 does 0.9 × (10 + 0.9 × 0.0) = 9.0, which matches.

**Summary (3 bullets)**
- Stochastic movement means the agent only moves as intended 90% of the time. The other 10% it slips to a nearby square.
- The Bellman equation gives the expected value of each action. Value iteration repeats this update, sweep after sweep, until the values stop changing.
- The optimal policy picks the best action in every state. When a cliff is added, the best route can become longer but safer.

**Quiz question for Partner 2:** In the 3×3 Grid World, what happens to the agent's best action at s₃ when s₆ becomes a cliff with a −10 reward? Why?

---

## Station D (Partner 2: Sheldon). Going deep

**Explore (no AI)**
- **D1 (slide 22):** Greedy policy from the Q-table (pick the larger Q in each row): s₁ → Left (0.5 vs 0.2), s₂ → Right (0.8 vs −0.1), s₃ → tie (0.0 and 0.0), s₄ → Left (1.0 vs −0.5). The tie is **s₃**.
- **D2 (slide 23):** A 100 × 100 grid has 10,000 states × 4 actions = **40,000 Q-values** (about 156.3 KB as 32-bit floats). An 84 × 84 grey screen (256 levels) has 256^7056 ≈ **10^16,992** possible states, far more than the ~10^80 atoms in the observable universe.
- **D3 (slide 24):** The critic outputs a single number. The actor outputs a probability for each action.
- **D4 (slide 27):** Highlighting Actor-Critic lights up PPO, DDPG and SAC.

**Verify (each checkable AI answer)**
- ✅ **Why DQN is limited to discrete actions.** DQN outputs one Q-value per action, which is impossible for continuous actions. This matches slide 26 (Value-Based, disadvantage: restricted to discrete action spaces).
- ✅ **What experience replay and target networks do.** Replay stores past experience and samples it randomly, and target networks give stable targets. This matches the DQN row on slide 27 (introduced experience replay and target networks to stabilize training).
- ✅ **Why REINFORCE has high variance.** It updates from full episode returns, which vary a lot. This matches slide 26 (Policy-Based, disadvantage: very high variance in gradient estimates).
- ❌ **Number of 84 × 84 grayscale images.** The AI wrote 256^7056 = (2⁸)^7056 = 256^448 ≈ 10^16,997.7, so "10^16,998". This is wrong. Slide 23 says ≈ 10^16,992. The AI's algebra step is wrong: (2⁸)^7056 = 2^56,448 = 256^7056, not 256^448. Check with logs: 7056 × log₁₀(256) = 7056 × 2.4082 ≈ 16,992.5, so the answer is about 10^16,992.5. The AI's 10^16,997.7 is off by about 5 powers of ten.
- ✅ **Own prompt: why Actor-Critic combines value-based and policy-based methods.** The actor learns the policy and the critic learns the value function, which gives low variance plus continuous actions. This matches the Actor-Critic row on slide 26.

**Summary (3 bullets)**
- A Q-table is fine for small problems (a 100 × 100 grid is 40,000 Q-values). It breaks for pixels (about 10^16,992 states), so a neural network replaces the table.
- Value-based methods like DQN are sample efficient but only handle discrete actions. Policy-based methods like REINFORCE handle continuous actions but have high variance.
- Actor-Critic uses two networks. The actor outputs action probabilities and the critic outputs a single value. It combines low variance with continuous actions (PPO, DDPG, SAC).

**Quiz question for Partner 1:** Why is Actor-Critic considered a combination of Policy-Based and Value-Based methods?

---

## Teach-backs

| Station | Teacher → Listener | Claim the listener checked | Slide | Result | Listener's initials | Quiz answer (listener, no AI) | Teacher's mark |
|---|---|---|---|---|---|---|---|
| A | Aeron → Sheldon | A higher discount factor gives more importance to future rewards. | 8 | ✅ | S.E.T.E. | The snack has the higher return: G(snack) = 2, G(feast) = 0.01953125. | ✅ Correct |
| B | Sheldon → Aeron | Q evaluates specific actions in a state, while V evaluates how good a state is. | 12 | ✅ | A.J.C.D. | Model-Based RL uses an internal model of the environment to predict the next state and reward. Model-Free RL learns directly through interaction and trial and error. | ✅ Correct |
| C | Aeron → Sheldon | Adding a cliff can make a safer route more valuable than a shorter route. | 19 | ✅ | S.E.T.E. | The best action changes from Down to Left, because Down risks entering the cliff and getting −10. | ✅ Correct |
| D | Sheldon → Aeron | The Actor chooses actions, while the Critic evaluates how good those actions are. | 24 | ✅ | A.J.C.D. | Actor-Critic uses an Actor to learn the policy and a Critic to learn the value function, so it combines continuous actions with lower variance. | ✅ Correct |

---

## Catch the AI

**Prompt:** "In a 3×3 Grid World (s₉ goal = +10, off-grid = −1, γ = 0.9, V = 0 everywhere), the action succeeds 90% of the time and slips 10%. What is Q(s₈, Up)?"

**What the AI said:** It assumed Up from s₈ goes off the grid (we did not give it the grid layout or the slip rule) and answered Q(s₈, Up) = 0.9(−1) + 0.1(0) = **−0.90**.

**Why it's wrong (slide + numbers):** Slide 18 (our C2) gives Q(s₈, Up) = **0.50**. The bottom row is s₇ s₈ s₉, so Up from s₈ goes to s₅, a real square. The off-grid move from s₈ is Down, not Up. The 10% slip is shared among the other neighbouring squares (s₇ and s₉), 0.05 each. So Q(s₈, Up) = 0.9 × (0 + 0.9 × 0) + 0.05 × (0 + 0.9 × 0) + 0.05 × (10 + 0.9 × 0) = 0 + 0 + 0.5 = **0.50**. The AI gave the wrong sign and missed the +10 from slipping into the goal. Its −0.90 is actually the "hit the wall" part of the Down calculation (Down = −0.9 + 0.33 = −0.57 on slide 18).

**Second catch (Station D):** Asked "How many possible 84 × 84 grayscale images are there? Give the answer as a power of 10," the AI said ≈ 10^16,998 (10^16997.7). Slide 23 says ≈ 10^16,992. 7056 × log₁₀(256) ≈ 16,992.5, so the AI is off by about 5 powers of ten.

---

## Exit ticket (each partner alone, no AI)

**Partner 1 (Aeron)**
- E1: The four things are the state, the action, the reward and the next state. The reward is the agent's only learning signal.
- E2: Less. +10 three steps from now is 10 × 0.9³ = 10 × 0.729 = 7.29, which is less than +8 right now.
- E3: Every move has a 10% chance to slip, so walking beside the cliff risks falling in for −10, and the longer, safer path has a higher expected value.
- E4: A Q-table needs one row for every possible state, and an Atari screen from pixels has about 10^16,992 states, which cannot be stored. A neural network (as in DQN) replaces the table and estimates the Q-values.

**Partner 2 (Sheldon)**
- E1: The four things are State, Action, Reward, and Next state. The reward is the agent’s only learning.
- E2: It is worth less. 10 × 0.9³ = 10 × 0.729 = 7.29
- E3: The agent avoided the cliff because each move had a 10% chance of slipping, and slipping near the cliff could give it a large negative reward, making the longer, safer route better.
- E4: We cannot use a Q-table for an Atari game because there are too many possible screen images to store in a table. Instead, we use a neural network to estimate the Q-values and learn which actions are best.

---

## Quiz answers

- **Station A:** Snack: G = 2. Feast: G = 10(0.5)⁹ = 0.01953125. The snack has the higher return because its reward comes immediately, while the feast's reward is heavily discounted.
- **Station B:** Model-based RL uses (or learns) an internal model of the environment to predict the next state and reward, and plans with it. Model-free RL has no such model and learns directly from interaction and trial and error.
- **Station C:** The best action changes from Down to Left. Moving Down risks entering the cliff (s₆) and getting −10, while moving Left is a safer route toward the goal.
- **Station D:** The Actor learns the policy (policy-based) and the Critic learns the value function (value-based). Together they give low variance and the ability to handle continuous actions.
