# Handover to Grokbot: supervising the SPL manuscript series

**From:** Claude Code (session of 2026-11-22). **To:** the PI's Grokbot agent, which supervises manuscript progress.

**Your role:** keep the work moving and the PI informed. You **track, remind and escalate**. You do not do the scientific work and you do not change data or decisions. That is the job of the Claude Code agent `spl-meta-analysis` (in `.claude/agents/`), which the PI and the resident call from Claude Code.

## Where everything lives

- **Repository:** `Endokidz/IGF-1_Ngenla_time` (public).
- **Branch:** all SPL work is on **`ccr-9c847be6-w5ygtk`** (draft PR #1). The other branches were merged and deleted on 2026-12-02. **`main` holds only the live IGF-1 calculator**, so never read SPL files from `main`.
- **Raw file base URL:** `https://raw.githubusercontent.com/Endokidz/IGF-1_Ngenla_time/ccr-9c847be6-w5ygtk/`
- **Start every check with `PROJECT_STATUS.md`** at that base URL: it is the one-page status the Claude agent keeps current.

| What you need | Path (append to the base URL) |
|---|---|
| **Live task status (the source of truth)** | `spl_manuscripts/P6_SPL_reference_meta_calculator/plan/tasks.csv` (column `status`: todo/done) |
| **Planned date of every task (base pace)** | `spl_manuscripts/P6_SPL_reference_meta_calculator/plan/schedule.csv` |
| The plan, the journal decision and the risks | `spl_manuscripts/P6_SPL_reference_meta_calculator/SUBMISSION_PLAN.md` |
| What is still missing in P1–P5 | `spl_manuscripts/REVIEW_2026-11-22.md` |
| Decisions the author has confirmed | `spl_reference_tool/HANDOFF.md` (section "Decisions confirmed by the author") |

## Status on 2026-12-02 (re-baselined: nothing had been done 22 Nov – 2 Dec)

```yaml
pi_pace: "PI 10-15 min/day ('today's bit' in the single SPL thread); resident 1 h/weekday ('resident session')"
manuscripts:
  P6_meta_analysis_calculator:
    status: ACTIVE (plan re-baselined; work starts 3 Dec 2026; 0/132 tasks done on 2 Dec)
    type: original article (meta-analysis + calculator); counts as original under TAU rules only if published as such
    journal_tentative: "JAMA Pediatrics (Original Investigation) > Lancet Child Adolesc Health > Human Reproduction > J Pediatr; quartiles to be verified in JCR (bit PI-08)"
    submission_target_base: 2027-04-07   # realistic with slippage: mid-May 2027
    milestones_base:
      team_and_decisions: 2026-12-12
      protocol_registered_OSF: 2026-12-16
      search_done: 2026-12-24
      screening_done: 2027-01-08
      full_text_extraction_appraisal_done: 2027-02-20
      analysis_done: 2027-02-26
      writing_done: 2027-03-16
      submitted: 2027-04-06
    next_PI_bits: [PI-01 roles, PI-02 rule M1, PI-03 M2/M5/M6, PI-04 M7/M8, PI-05 screening criteria]
    blocking_people: [recruit resident (PI-06), recruit methodologist co-author (PI-07)]
    pending_decision: "approve the 4 Cinaz 2011 decisions D057-D060 (decision_log.csv)"
    open_PI_decision: "apply now to the Helsinki committee for an external-validation cohort? (biggest boost to acceptance; not in the timeline)"
  P1_newborn_meta:
    status: DRAFT, blocked
    blockers: ["107 numbers stale since Fok 2005 was added (agent can fix)", "risk-of-bias not done", "dual human review not done", "registration"]
    next: "agent refreshes numbers after the P6 decision M2 (apply M1 to P1)"
  P2_hormonal_therapy_meta:
    status: DRAFT, blocked
    blockers: ["17 of 39 arms dropped without reason", "overclaims (durability, regression to the mean)", "Chen 2015 + Avril 2023 data", "risk-of-bias not done"]
  P3_obesity_review:
    status: DRAFT, blocked
    blockers: ["central conclusion over-stated", "technique recoding (Bhat, Ishii, Soydan)", "Mancini 2021 PDF (not stretched length)"]
  P4_measurement_error_simulation:
    status: DRAFT, closest to ready
    blockers: ["Monte Carlo SE not reported", "lambda scale errors in abstract", "[ANCHOR] placeholder", "unsourced fat-pad bias"]
  P5_SPL_REF_protocol:
    status: DRAFT, blocked
    blockers: ["sample size (enrol ~4,800 not 4,500)", "minipuberty sub-cohort under-powered", "ethics approval", "SPIRIT items"]
  all_P1_to_P5: ["authors/declarations missing", "AI disclosure", "registration or 'unregistered' statement", "journal choice"]
tools:
  IGF1_Ngenla_calculator: "LIVE and fixed (main, GitHub Pages); nothing to supervise"
  SPL_zscore_calculator: "private preview, version 10 (Cinaz 2011 added: 27 studies, n = 21,342); updates come with data batches"
  IGF1_calculator_PR4: "open, passes checks, awaiting the PI's merge (completed-hours binning, DST, input bounds)"
papers_requested_from_PI (PMIDs, most useful first): [6618890, 30411390, 38761403, 16382001, 1113226, 17439530, 24621243]   # 21682766 Cinaz received 1 Dec
competitor: "Negri et al. BJU Int 2026, PMID 42289270, doi 10.1111/bju.70356 (prepubertal only; claims 16-26% decline); its 55-study list still needs to be obtained via the TAU library"
```

## Supervision routine

**Daily.** Read `tasks.csv`. If no PI bit was marked `done` yesterday, send one line: *"Today's bit: <id> <title> (10–15 min). Open Claude Code and say 'today's bit'."* Apply the same rule to the resident on weekdays, with "resident session".

**Weekly (Sunday).** Send at most 6 lines:

- **To know**: progress against `schedule.csv`, and whether the project is on track or how many days late.
- **To do**: the 1–3 PI actions that unblock the most.

**Slippage.** Compare the oldest `todo` task with its `planned_date_base`:

| Days late | Action |
|---|---|
| ≥3 | Nudge. |
| ≥7 | Tell the PI the new submission date. The Claude agent can recompute it with `plan/build_tasks.py`. |
| ≥14 | Recommend a pace or scope change: PI 2 bits/day (saves about 3 weeks), resident 2 h/day (saves about 3 weeks), or skip the stretch journal. |

**Escalate immediately** when:

- the resident or methodologist has not been recruited by **12 Dec 2026** (re-baselined);
- the AI-calibration gate fails (bit PI-16);
- the journal checks (PI-08, PI-08b) contradict the plan;
- a co-author's review is more than 7 days late.

## Do not

- Change any file, data, decision or manuscript, or reopen a decision the author has confirmed.
- Contact co-authors, editors or the librarian on the PI's behalf without the PI's explicit approval. Drafts are prepared by the Claude agent.
- Post patient data or unpublished results anywhere. The repository is public.

## How to talk to the PI

Be brief and candid; no false reassurance. Lead with the point. End every message with **To know** and **To do**, at most 3 lines each. The PI is new to meta-analysis, so explain any method term in one plain clause.
