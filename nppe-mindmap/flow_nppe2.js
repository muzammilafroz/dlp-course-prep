window.FLOW_DATA = window.FLOW_DATA || {};
window.FLOW_DATA.nppe2 = {
 "main": "main",
 "flows": {
  "main": {
   "title": "NPPE-2: the two notebooks in order",
   "ref": "nppe2-root",
   "loc": "Both notebooks",
   "steps": [
    {
     "op": "start",
     "t": "Start: 900 training clips, 100 test clips, 29 listed items"
    },
    {
     "op": "do",
     "t": "Training notebook `nppe2-train-six-r1` (14 code cells)",
     "ref": "train",
     "sub": "f-train"
    },
    {
     "op": "do",
     "t": "Inference notebook, three models (10 code cells)",
     "ref": "infer",
     "sub": "f-infer"
    },
    {
     "op": "end",
     "t": "End: `submission.csv`, scored by per-clip WER"
    }
   ]
  },
  "f-train": {
   "title": "Training notebook nppe2-train-six-r1",
   "ref": "train",
   "loc": "Training · Cells 2–30 (= the ZIP's train.ipynb)",
   "steps": [
    {
     "op": "start",
     "t": "Start a Kaggle session (one T4 GPU)"
    },
    {
     "op": "do",
     "t": "Cell 2: install `peft` if missing, remove `torchao`",
     "ref": "t-c2",
     "sub": "f-setup"
    },
    {
     "op": "do",
     "t": "Cell 3: seed, folds, Hub names, three `MEMBERS`",
     "ref": "t-c3",
     "code": "N_FOLDS, VAL_FOLD = 5, 0\nPROBE_VAL_ROWS = 90"
    },
    {
     "op": "do",
     "t": "Cell 3: seed `random`, `numpy` and `torch` with 0",
     "ref": "t-c3-seed",
     "code": "random.seed(SEED); np.random.seed(SEED); torch.manual_seed(SEED)"
    },
    {
     "op": "do",
     "t": "Cell 5: define the shared text helpers (no output)",
     "ref": "t-c5"
    },
    {
     "op": "do",
     "t": "Cell 7: read the CSV files, find the 1,000 wav files",
     "ref": "t-c7",
     "sub": "f-data"
    },
    {
     "op": "do",
     "t": "Cell 8: explore clip lengths, word counts and items",
     "ref": "t-c8",
     "sub": "f-explore"
    },
    {
     "op": "do",
     "t": "Cell 11: test the cleaning rule, simulate training pairs",
     "ref": "t-c11",
     "sub": "f-c11"
    },
    {
     "op": "do",
     "t": "Cell 14: grouped folds, held-out task, two baselines",
     "ref": "t-c14",
     "sub": "f-c14"
    },
    {
     "op": "do",
     "t": "Cell 18: define `load16k`, `Scorer` and `panel_texts`",
     "ref": "t-c18"
    },
    {
     "op": "do",
     "t": "Cell 19: define `load_member` and `fit`",
     "ref": "t-c19"
    },
    {
     "op": "do",
     "t": "Cell 21: per family a fold model, then two final models",
     "ref": "t-c21",
     "sub": "f-c21"
    },
    {
     "op": "do",
     "t": "Cell 23: compare the models on 84 rows, ablate the rule",
     "ref": "t-c23",
     "sub": "f-c23"
    },
    {
     "op": "do",
     "t": "Cell 25: error analysis on the held-out fold",
     "ref": "t-c25",
     "sub": "f-c25"
    },
    {
     "op": "do",
     "t": "Cell 28: list the saved files; upload only with a token",
     "ref": "t-c28",
     "sub": "f-c28"
    },
    {
     "op": "io",
     "t": "Cell 30: print the total run time (129.9 min)",
     "ref": "t-c30",
     "code": "print(\"total run time: %.1f min\" % ((time.time() - T_START) / 60))"
    },
    {
     "op": "end",
     "t": "End: six merged models of this run in `/kaggle/working/hub`"
    }
   ]
  },
  "f-infer": {
   "title": "Inference notebook (three models)",
   "ref": "infer",
   "loc": "Inference · Cells 2–29 (= the ZIP's inference.ipynb)",
   "steps": [
    {
     "op": "start",
     "t": "Start a new Kaggle session (one T4 GPU)"
    },
    {
     "op": "do",
     "t": "Cell 2: the same setup as training Cell 2",
     "ref": "i-c2",
     "sub": "f-setup"
    },
    {
     "op": "do",
     "t": "Cell 5: Hub repo, folder `first-three-models`, seeds 0",
     "ref": "i-c5",
     "code": "HUB_FOLDER = \"first-three-models\"\nrandom.seed(0); np.random.seed(0); torch.manual_seed(0)"
    },
    {
     "op": "do",
     "t": "Cell 8: the same text helpers as training Cell 5",
     "ref": "i-c8"
    },
    {
     "op": "do",
     "t": "Cell 11: the same scorer as training Cell 18",
     "ref": "i-c11"
    },
    {
     "op": "do",
     "t": "Cell 14: read the data, as in training Cell 7",
     "ref": "i-c14",
     "sub": "f-data"
    },
    {
     "op": "do",
     "t": "Cell 17: restorer, filler panel and filler counts",
     "ref": "i-c17",
     "sub": "f-i17"
    },
    {
     "op": "do",
     "t": "Cell 20: rows whose original follows from the rule",
     "ref": "i-c20",
     "sub": "f-i20"
    },
    {
     "op": "do",
     "t": "Cell 23: download the first run's three adapters from the Hub",
     "ref": "i-c23",
     "sub": "f-i23"
    },
    {
     "op": "do",
     "t": "Cell 26: for each model, score every test row",
     "ref": "i-c26",
     "sub": "f-i26"
    },
    {
     "op": "do",
     "t": "Cell 29: decide, check the filler style, write the files",
     "ref": "i-c29",
     "sub": "f-i29"
    },
    {
     "op": "end",
     "t": "End: `submission.csv` (100 rows) in `/kaggle/working`"
    }
   ]
  },
  "f-setup": {
   "title": "Cell 2: setup (both notebooks)",
   "ref": "t-c2",
   "loc": "Training · Cell 2 = Inference · Cell 2",
   "steps": [
    {
     "op": "start",
     "t": "Cell 2 starts"
    },
    {
     "op": "do",
     "t": "note the start time",
     "ref": "t-c2",
     "code": "T_START = time.time()"
    },
    {
     "op": "loop",
     "t": "for each needed package: only `peft`",
     "ref": "t-c2",
     "code": "need = [p for p in (\"peft\",) if not have(p)]",
     "body": [
      {
       "op": "if",
       "t": "does `have()` import it without an error?",
       "ref": "t-c2",
       "yes": [
        {
         "op": "do",
         "t": "already installed: nothing to do",
         "ref": "t-c2"
        }
       ],
       "no": [
        {
         "op": "do",
         "t": "add it to `need`",
         "ref": "t-c2"
        }
       ]
      }
     ]
    },
    {
     "op": "if",
     "t": "is anything in `need`?",
     "ref": "t-c2",
     "yes": [
      {
       "op": "io",
       "t": "pip install the missing package",
       "ref": "t-c2",
       "code": "subprocess.run([sys.executable, \"-m\", \"pip\", \"install\", \"-q\"] + need)"
      }
     ],
     "no": []
    },
    {
     "op": "io",
     "t": "pip uninstall `torchao` (an old copy makes PEFT fail)",
     "ref": "t-c2"
    },
    {
     "op": "io",
     "t": "print the Python, torch, transformers and peft versions",
     "ref": "t-c2"
    },
    {
     "op": "io",
     "t": "print the number of GPUs and the GPU name",
     "ref": "t-c2"
    },
    {
     "op": "end",
     "t": "Cell 2 done"
    }
   ]
  },
  "f-data": {
   "title": "Data loading (training Cell 7 = inference Cell 14)",
   "ref": "t-c7",
   "loc": "Training · Cell 7 = Inference · Cell 14",
   "steps": [
    {
     "op": "start",
     "t": "Data loading starts"
    },
    {
     "op": "do",
     "t": "find the input folder that has `unique_disfluencies.csv`",
     "ref": "t-c7"
    },
    {
     "op": "do",
     "t": "map each clip id to its wav path (`AUDIO_PATH`)",
     "ref": "t-c7"
    },
    {
     "op": "do",
     "t": "read `train.csv` and `test.csv` with `read_csv`",
     "ref": "t-c7",
     "code": "train_rows = read_csv(os.path.join(DATA_DIR, \"train.csv\"))",
     "sub": "f-norm"
    },
    {
     "op": "do",
     "t": "read the 29 listed items, spaces tidied with `norm`",
     "ref": "t-c7",
     "sub": "f-norm"
    },
    {
     "op": "loop",
     "t": "for each training row",
     "ref": "t-c7",
     "code": "for r in train_rows:",
     "body": [
      {
       "op": "do",
       "t": "`ref` = the transcript with tidy spaces",
       "ref": "t-c7",
       "code": "r[\"ref\"] = norm(r[\"transcript\"])"
      }
     ]
    },
    {
     "op": "loop",
     "t": "for each test row",
     "ref": "t-c7",
     "code": "for r in test_rows:",
     "body": [
      {
       "op": "do",
       "t": "`clean` = the given clean text with tidy spaces",
       "ref": "t-c7",
       "code": "r[\"clean\"] = norm(r[\"transcript\"])"
      }
     ]
    },
    {
     "op": "io",
     "t": "print: 900 train rows, 100 test rows, 29 items, 1,000 wavs",
     "ref": "t-c7"
    },
    {
     "op": "end",
     "t": "data ready"
    }
   ]
  },
  "f-explore": {
   "title": "Cell 8: exploration",
   "ref": "t-c8",
   "loc": "Training · Cell 8",
   "steps": [
    {
     "op": "start",
     "t": "Cell 8 starts"
    },
    {
     "op": "loop",
     "t": "for each of the 1,000 wav files",
     "ref": "t-c8-audio",
     "code": "for i, p in AUDIO_PATH.items():",
     "body": [
      {
       "op": "io",
       "t": "read the file header only (`sf.info`)",
       "ref": "t-c8-audio",
       "code": "info = sf.info(p)"
      },
      {
       "op": "do",
       "t": "seconds = frames / rate; count each rate and channel count",
       "ref": "t-c8-audio",
       "code": "secs[i] = info.frames / info.samplerate"
      }
     ]
    },
    {
     "op": "io",
     "t": "print rates, total hours, min / median / max seconds",
     "ref": "t-c8-audio"
    },
    {
     "op": "do",
     "t": "sort the training transcripts by word count",
     "ref": "t-c8-words",
     "code": "words = sorted(len(r[\"ref\"].split()) for r in train_rows)"
    },
    {
     "op": "io",
     "t": "print word counts and the 205 rows of at most 4 words",
     "ref": "t-c8-words"
    },
    {
     "op": "io",
     "t": "print distinct transcripts: 801 of 900",
     "ref": "t-c8-distinct"
    },
    {
     "op": "loop",
     "t": "for each training row",
     "ref": "t-c8",
     "body": [
      {
       "op": "do",
       "t": "listed items present as whole tokens",
       "ref": "h-tokc",
       "sub": "f-tokc"
      },
      {
       "op": "loop",
       "t": "for each such item",
       "ref": "t-c8",
       "code": "for d in token_candidates(r[\"ref\"], ITEMS):",
       "body": [
        {
         "op": "do",
         "t": "count the row for that item",
         "ref": "t-c8",
         "code": "occ[d] += 1"
        }
       ]
      }
     ]
    },
    {
     "op": "io",
     "t": "print the items by number of rows that contain them",
     "ref": "t-c8"
    },
    {
     "op": "io",
     "t": "print empty test transcripts: 10 of 100",
     "ref": "t-c8"
    },
    {
     "op": "end",
     "t": "Cell 8 done"
    }
   ]
  },
  "f-c11": {
   "title": "Cell 11: is the cleaning rule real?",
   "ref": "t-c11",
   "loc": "Training · Cell 11",
   "steps": [
    {
     "op": "start",
     "t": "Cell 11 starts"
    },
    {
     "op": "do",
     "t": "`train_refs` = the 900 training transcripts",
     "ref": "t-c11",
     "code": "train_refs = [r[\"ref\"] for r in train_rows]"
    },
    {
     "op": "do",
     "t": "find the test rows with damaged words",
     "ref": "h-broken",
     "code": "damaged = [r for r in test_rows if broken_tokens(r[\"clean\"])]",
     "sub": "f-broken"
    },
    {
     "op": "io",
     "t": "print: 7 clean test rows with damaged words",
     "ref": "t-c11-evid"
    },
    {
     "op": "loop",
     "t": "for each test row",
     "ref": "t-c11-evid",
     "code": "for r in test_rows:",
     "body": [
      {
       "op": "loop",
       "t": "for each training text t and item d (stop at a match)",
       "ref": "t-c11-evid",
       "body": [
        {
         "op": "do",
         "t": "delete d from t",
         "ref": "h-host",
         "sub": "f-host"
        }
       ]
      },
      {
       "op": "if",
       "t": "did some (t, d) give exactly the clean text?",
       "ref": "t-c11-evid",
       "yes": [
        {
         "op": "do",
         "t": "count a hit",
         "ref": "t-c11-evid",
         "code": "hit += 1"
        }
       ],
       "no": []
      }
     ]
    },
    {
     "op": "io",
     "t": "print: 30 of 100 clean rows reproduced exactly",
     "ref": "t-c11-evid"
    },
    {
     "op": "do",
     "t": "random generator with seed 0",
     "ref": "t-c11-sim",
     "code": "rng = random.Random(SEED)"
    },
    {
     "op": "do",
     "t": "simulate one (item, clean text) per training row",
     "ref": "t-c11-sim",
     "code": "sim = [simulate(r[\"ref\"], rng) for r in train_rows]",
     "sub": "f-sim"
    },
    {
     "op": "io",
     "t": "print shares: empty 0.092, damaged 0.071 (test 0.100, 0.070)",
     "ref": "t-c11-match"
    },
    {
     "op": "end",
     "t": "the simulated task looks like the test file"
    }
   ]
  },
  "f-sim": {
   "title": "simulate(ref, rng)",
   "ref": "t-c11-sim",
   "loc": "Training · Cell 11 · simulate()",
   "steps": [
    {
     "op": "start",
     "t": "simulate(ref, rng)"
    },
    {
     "op": "do",
     "t": "listed items present as whole tokens",
     "ref": "h-tokc",
     "code": "cands = token_candidates(ref, ITEMS)",
     "sub": "f-tokc"
    },
    {
     "op": "if",
     "t": "no item present?",
     "ref": "t-c11-sim",
     "yes": [
      {
       "op": "do",
       "t": "return (None, ref): nothing to delete",
       "ref": "t-c11-sim",
       "code": "return None, ref"
      }
     ],
     "no": [
      {
       "op": "do",
       "t": "pick one of them at random",
       "ref": "t-c11-sim",
       "code": "d = rng.choice(cands)"
      },
      {
       "op": "do",
       "t": "delete it everywhere with `host_clean`",
       "ref": "h-host",
       "code": "return d, host_clean(ref, d)",
       "sub": "f-host"
      }
     ]
    },
    {
     "op": "end",
     "t": "return (deleted item, clean text)"
    }
   ]
  },
  "f-c14": {
   "title": "Cell 14: folds, held-out task, baselines",
   "ref": "t-c14",
   "loc": "Training · Cell 14",
   "steps": [
    {
     "op": "start",
     "t": "Cell 14 starts"
    },
    {
     "op": "loop",
     "t": "for each training row",
     "ref": "t-c14-groups",
     "code": "for r in train_rows:",
     "body": [
      {
       "op": "if",
       "t": "more than 6 words?",
       "ref": "t-c14-groups",
       "yes": [
        {
         "op": "do",
         "t": "group it with rows of the same transcript",
         "ref": "t-c14-groups"
        }
       ],
       "no": [
        {
         "op": "do",
         "t": "its own group `short:` + id",
         "ref": "t-c14-groups"
        }
       ]
      }
     ]
    },
    {
     "op": "do",
     "t": "sort the group keys and shuffle them (seed 1234)",
     "ref": "t-c14-groups",
     "code": "random.Random(1234).shuffle(keys)"
    },
    {
     "op": "loop",
     "t": "for each group, in shuffled order",
     "ref": "t-c14-groups",
     "code": "for i, k in enumerate(keys):",
     "body": [
      {
       "op": "do",
       "t": "every row of the group gets fold i mod 5",
       "ref": "t-c14-groups",
       "code": "r[\"fold\"] = i % N_FOLDS"
      }
     ]
    },
    {
     "op": "io",
     "t": "fold 0 held out; print: 719 training rows, 181 held-out",
     "ref": "t-c14-groups"
    },
    {
     "op": "do",
     "t": "text-only restorer from the 719 training transcripts only",
     "ref": "t-c14-held",
     "code": "restorer_val = TextRestorer([r[\"ref\"] for r in tr_rows], ITEMS)",
     "sub": "f-tr"
    },
    {
     "op": "do",
     "t": "random generator with seed 1000 + fold",
     "ref": "t-c14-held",
     "code": "rng = random.Random(1000 + VAL_FOLD)"
    },
    {
     "op": "loop",
     "t": "for each held-out row",
     "ref": "t-c14-held",
     "code": "for r in va_rows:",
     "body": [
      {
       "op": "do",
       "t": "simulate its deleted item and clean text",
       "ref": "t-c11-sim",
       "code": "r[\"item\"], r[\"clean\"] = simulate(r[\"ref\"], rng)",
       "sub": "f-sim"
      }
     ]
    },
    {
     "op": "do",
     "t": "keep the held-out rows that lost an item",
     "ref": "t-c14-held",
     "code": "va_sim = [r for r in va_rows if r[\"item\"]]"
    },
    {
     "op": "do",
     "t": "baseline 1: `report` on the unchanged clean text",
     "ref": "t-c14-base",
     "sub": "f-report"
    },
    {
     "op": "do",
     "t": "baseline 2 predicts each row with `text_only`",
     "ref": "t-c14-report",
     "sub": "f-textonly"
    },
    {
     "op": "do",
     "t": "baseline 2: `report` on the text-only repair",
     "ref": "t-c14-base",
     "sub": "f-report"
    },
    {
     "op": "io",
     "t": "printed: 0.2555 unchanged, 0.2040 text-only repair",
     "ref": "t-c14-base"
    },
    {
     "op": "end",
     "t": "folds and baselines ready"
    }
   ]
  },
  "f-groupof": {
   "title": "group_of(r): four kinds of row",
   "ref": "t-c14-groupof",
   "loc": "Training · Cell 14 · group_of()",
   "steps": [
    {
     "op": "start",
     "t": "group_of(r)"
    },
    {
     "op": "if",
     "t": "is the clean text empty?",
     "ref": "t-c14-groupof",
     "yes": [
      {
       "op": "do",
       "t": "group \"empty clean text\"",
       "ref": "t-c14-groupof"
      }
     ],
     "no": [
      {
       "op": "do",
       "t": "look for damaged words",
       "ref": "h-broken",
       "sub": "f-broken"
      },
      {
       "op": "if",
       "t": "item a single letter, or damaged words found?",
       "ref": "t-c14-groupof",
       "yes": [
        {
         "op": "do",
         "t": "group \"damaged words\"",
         "ref": "t-c14-groupof"
        }
       ],
       "no": [
        {
         "op": "if",
         "t": "reference of 4 words or fewer?",
         "ref": "t-c14-groupof",
         "yes": [
          {
           "op": "do",
           "t": "group \"short row\" (≤ 4 words)",
           "ref": "t-c14-groupof"
          }
         ],
         "no": [
          {
           "op": "do",
           "t": "group \"longer row\"",
           "ref": "t-c14-groupof"
          }
         ]
        }
       ]
      }
     ]
    },
    {
     "op": "end",
     "t": "return the group name"
    }
   ]
  },
  "f-report": {
   "title": "report(title, pred, rows)",
   "ref": "t-c14-report",
   "loc": "Training · Cell 14 · report()",
   "steps": [
    {
     "op": "start",
     "t": "report(title, pred, rows)"
    },
    {
     "op": "loop",
     "t": "for each row",
     "ref": "t-c14-report",
     "code": "for r in rows:",
     "body": [
      {
       "op": "do",
       "t": "its group: empty, damaged, short or longer",
       "ref": "t-c14-groupof",
       "code": "g = group_of(r)",
       "sub": "f-groupof"
      },
      {
       "op": "do",
       "t": "predict with `pred(r)`; add the row WER to the group",
       "ref": "h-wer",
       "code": "by[g] += row_wer(r[\"ref\"], pred(r))",
       "sub": "f-wer"
      },
      {
       "op": "do",
       "t": "count the row in its group",
       "ref": "t-c14-report",
       "code": "n[g] += 1"
      }
     ]
    },
    {
     "op": "do",
     "t": "total = sum of row WERs / number of rows",
     "ref": "t-c14-report",
     "code": "tot = sum(by.values()) / max(1, len(rows))"
    },
    {
     "op": "io",
     "t": "print the total and the mean WER of each group",
     "ref": "t-c14-report"
    },
    {
     "op": "end",
     "t": "return the total"
    }
   ]
  },
  "f-textonly": {
   "title": "text_only(clean, restorer)",
   "ref": "t-c14-report",
   "loc": "Training · Cell 14 · text_only()",
   "steps": [
    {
     "op": "start",
     "t": "text_only(clean, restorer)"
    },
    {
     "op": "if",
     "t": "is the clean text empty?",
     "ref": "t-c14-report",
     "yes": [
      {
       "op": "do",
       "t": "return the most common filler (`empty_guess`)",
       "ref": "h-tr-init"
      }
     ],
     "no": [
      {
       "op": "do",
       "t": "return the repaired text from `restore_info`",
       "ref": "h-tr-restore",
       "sub": "f-restore"
      }
     ]
    },
    {
     "op": "end",
     "t": "return the text"
    }
   ]
  },
  "f-c21": {
   "title": "Cell 21: loop over the three families",
   "ref": "t-c21",
   "loc": "Training · Cell 21",
   "steps": [
    {
     "op": "start",
     "t": "Cell 21 starts"
    },
    {
     "op": "do",
     "t": "the filler panel from all 900 transcripts (184 texts)",
     "ref": "lp-setup",
     "code": "PANEL = panel_texts(train_refs, ITEMS)",
     "sub": "f-panel"
    },
    {
     "op": "do",
     "t": "90 held-out rows to probe (shuffled, seed 77)",
     "ref": "lp-setup",
     "code": "random.Random(77 + VAL_FOLD).shuffle(probe_rows)"
    },
    {
     "op": "loop",
     "t": "for each family in `MEMBERS` (3)",
     "ref": "t-c3-members",
     "code": "for m in MEMBERS:",
     "body": [
      {
       "op": "do",
       "t": "load the fp16 base with a fresh LoRA adapter",
       "ref": "lp-cache",
       "code": "sc = load_member(m)",
       "sub": "f-lm"
      },
      {
       "op": "do",
       "t": "cache the encoder output of all 1,000 clips",
       "ref": "lp-cache",
       "code": "sc.cache_encoder(all_ids, AUDIO_PATH)",
       "sub": "f-cache"
      },
      {
       "op": "do",
       "t": "fold model: train on the 719 rows (seed 0)",
       "ref": "lp-fold",
       "code": "fit(sc, tr_rows, m, SEED)",
       "sub": "f-fit"
      },
      {
       "op": "do",
       "t": "free transcription of the 181 held-out clips",
       "ref": "lp-greedy",
       "code": "hyp = sc.greedy([r[\"id\"] for r in va_rows])",
       "sub": "f-greedy"
      },
      {
       "op": "do",
       "t": "pooled word errors of those transcripts",
       "ref": "lp-greedy",
       "sub": "f-wer"
      },
      {
       "op": "loop",
       "t": "for each of the 90 probe rows",
       "ref": "lp-probe",
       "code": "for r in probe_rows:",
       "body": [
        {
         "op": "do",
         "t": "`probe`: score its candidates, true original added",
         "ref": "lp-probe",
         "sub": "f-probe"
        }
       ]
      },
      {
       "op": "loop",
       "t": "for each held-out row whose clean text is empty",
       "ref": "lp-probe",
       "body": [
        {
         "op": "do",
         "t": "`panel`: score the 184 panel texts on the clip",
         "ref": "s-panel",
         "sub": "f-score"
        }
       ]
      },
      {
       "op": "io",
       "t": "print transcript WER, rows scored, empty rows scored",
       "ref": "lp-greedy"
      },
      {
       "op": "do",
       "t": "pick a test row with text for the merge check",
       "ref": "lp-merge"
      },
      {
       "op": "do",
       "t": "final models on all 900 rows, one per seed",
       "ref": "lp-final",
       "sub": "f-c21-final"
      },
      {
       "op": "do",
       "t": "drop the family's model and cache; free the GPU",
       "ref": "s-dev",
       "sub": "f-gpu"
      }
     ]
    },
    {
     "op": "io",
     "t": "write `members.json` (the six names) into `hub/`",
     "ref": "lp-json"
    },
    {
     "op": "io",
     "t": "write `validation.json` (held-out records)",
     "ref": "lp-json"
    },
    {
     "op": "end",
     "t": "six merged models of this run saved in `hub/`"
    }
   ]
  },
  "f-c21-final": {
   "title": "Cell 21: final models, one per seed",
   "ref": "lp-final",
   "loc": "Training · Cell 21 · final models",
   "steps": [
    {
     "op": "start",
     "t": "final models of one family"
    },
    {
     "op": "loop",
     "t": "for each seed in [0, 1]",
     "ref": "lp-final",
     "code": "for k, seed in enumerate(m.get(\"seeds\", [SEED])):",
     "body": [
      {
       "op": "if",
       "t": "second seed or later (k not 0)?",
       "ref": "lp-final",
       "yes": [
        {
         "op": "do",
         "t": "drop the merged model; free the GPU",
         "ref": "s-dev",
         "sub": "f-gpu"
        },
        {
         "op": "do",
         "t": "load the base again with a fresh adapter",
         "ref": "l-lm",
         "code": "sc = load_member(m)",
         "sub": "f-lm"
        },
        {
         "op": "do",
         "t": "reuse the cached encoder outputs",
         "ref": "lp-final",
         "code": "sc.enc = enc_cache"
        }
       ],
       "no": []
      },
      {
       "op": "do",
       "t": "train on all 900 rows with this seed",
       "ref": "lp-final",
       "code": "fit(sc, train_rows, m, seed)",
       "sub": "f-fit"
      },
      {
       "op": "do",
       "t": "score the check row before merging",
       "ref": "lp-merge",
       "sub": "f-score"
      },
      {
       "op": "do",
       "t": "merge: cast to fp32, fold the adapter in, back to fp16",
       "ref": "lp-merge",
       "code": "merged = sc.model.float().merge_and_unload().half()"
      },
      {
       "op": "do",
       "t": "score the check row again after merging",
       "ref": "lp-merge",
       "sub": "f-score"
      },
      {
       "op": "io",
       "t": "save merged weights + processor to `hub/` + name",
       "ref": "lp-save",
       "code": "merged.save_pretrained(out_dir, safe_serialization=True)\nsc.proc.save_pretrained(out_dir)"
      },
      {
       "op": "io",
       "t": "print the size and the scores before / after merging",
       "ref": "lp-merge"
      }
     ]
    },
    {
     "op": "end",
     "t": "two merged models of this family saved"
    }
   ]
  },
  "f-c23": {
   "title": "Cell 23: models compared, rule ablated",
   "ref": "t-c23",
   "loc": "Training · Cell 23",
   "steps": [
    {
     "op": "start",
     "t": "Cell 23 starts"
    },
    {
     "op": "do",
     "t": "probe rows that every model scored without failure",
     "ref": "x-table"
    },
    {
     "op": "io",
     "t": "print: 84 held-out rows with full candidate scores",
     "ref": "x-table"
    },
    {
     "op": "do",
     "t": "`report`: unchanged clean text (0.1823)",
     "ref": "x-table",
     "sub": "f-report"
    },
    {
     "op": "do",
     "t": "`report`: text-only repair (0.1564)",
     "ref": "x-table",
     "sub": "f-report"
    },
    {
     "op": "loop",
     "t": "for each of the three models",
     "ref": "x-table",
     "code": "for n in names:",
     "body": [
      {
       "op": "do",
       "t": "`report` with `probe_decide` on that model's records",
       "ref": "h-pd",
       "sub": "f-pd"
      }
     ]
    },
    {
     "op": "if",
     "t": "more than one model?",
     "ref": "x-table",
     "yes": [
      {
       "op": "do",
       "t": "`report` with `ensemble_decide`: scores added (0.0977)",
       "ref": "h-ed",
       "sub": "f-ed"
      }
     ],
     "no": []
    },
    {
     "op": "loop",
     "t": "for each of 5 rule variants (first model)",
     "ref": "x-abl",
     "body": [
      {
       "op": "do",
       "t": "`report` with `probe_decide` and changed settings",
       "ref": "x-abl",
       "sub": "f-pd"
      }
     ]
    },
    {
     "op": "end",
     "t": "comparison and ablation printed"
    }
   ]
  },
  "f-c25": {
   "title": "Cell 25: error analysis",
   "ref": "t-c25",
   "loc": "Training · Cell 25",
   "steps": [
    {
     "op": "start",
     "t": "Cell 25 starts"
    },
    {
     "op": "loop",
     "t": "for each of the 84 scored rows (first model)",
     "ref": "e-true",
     "code": "for r in scored:",
     "body": [
      {
       "op": "if",
       "t": "true original scored, and no repaired base?",
       "ref": "e-true",
       "yes": [
        {
         "op": "do",
         "t": "note: true original above the unchanged text?",
         "ref": "e-true",
         "code": "by[r[\"item\"]].append(q[\"S_true\"] > q[\"S0\"])"
        }
       ],
       "no": []
      }
     ]
    },
    {
     "op": "io",
     "t": "print the share per deleted item and overall (0.61)",
     "ref": "e-true"
    },
    {
     "op": "loop",
     "t": "for each of the 719 training transcripts",
     "ref": "e-empty",
     "body": [
      {
       "op": "do",
       "t": "strip punctuation from its tokens",
       "ref": "h-norm",
       "sub": "f-norm"
      },
      {
       "op": "do",
       "t": "is it one listed item repeated?",
       "ref": "h-run",
       "sub": "f-run"
      },
      {
       "op": "if",
       "t": "an item run?",
       "ref": "e-empty",
       "yes": [
        {
         "op": "do",
         "t": "count it in the prior",
         "ref": "h-pp-prior",
         "code": "prior[\" \".join(toks)] += 1"
        }
       ],
       "no": []
      }
     ]
    },
    {
     "op": "do",
     "t": "held-out rows with an empty clean text, panel scored",
     "ref": "e-empty"
    },
    {
     "op": "if",
     "t": "any such rows (16 here)?",
     "ref": "e-empty",
     "yes": [
      {
       "op": "do",
       "t": "WER of always the most common filler (0.792)",
       "ref": "e-empty",
       "sub": "f-wer"
      },
      {
       "op": "do",
       "t": "WER of the panel pick (0.762)",
       "ref": "h-pp",
       "sub": "f-pp"
      },
      {
       "op": "io",
       "t": "print both",
       "ref": "e-empty"
      }
     ],
     "no": []
    },
    {
     "op": "do",
     "t": "sort rows by the WER of the ensemble decision",
     "ref": "e-worst",
     "sub": "f-ed"
    },
    {
     "op": "loop",
     "t": "for each of the 6 worst rows",
     "ref": "e-worst",
     "code": "for r in bad:",
     "body": [
      {
       "op": "io",
       "t": "print the item, the row WER, the truth and the prediction",
       "ref": "e-worst"
      }
     ]
    },
    {
     "op": "end",
     "t": "error analysis printed"
    }
   ]
  },
  "f-c28": {
   "title": "Cell 28: saved files and Hub upload",
   "ref": "t-c28",
   "loc": "Training · Cell 28",
   "steps": [
    {
     "op": "start",
     "t": "Cell 28 starts"
    },
    {
     "op": "loop",
     "t": "for each file under `hub/`",
     "ref": "u-list",
     "code": "for root, _, files in os.walk(HUB_DIR):",
     "body": [
      {
       "op": "if",
       "t": "larger than 1 MB, or a .json file?",
       "ref": "u-list",
       "yes": [
        {
         "op": "io",
         "t": "print its size and path",
         "ref": "u-list"
        }
       ],
       "no": []
      }
     ]
    },
    {
     "op": "if",
     "t": "can the Kaggle secret `HF_TOKEN` be read?",
     "ref": "u-skip",
     "yes": [
      {
       "op": "do",
       "t": "keep the token (it is never printed)",
       "ref": "u-skip",
       "code": "token = UserSecretsClient().get_secret(\"HF_TOKEN\")"
      }
     ],
     "no": [
      {
       "op": "io",
       "t": "print: no HF_TOKEN secret available",
       "ref": "u-skip"
      }
     ],
     "nl": "no (this run: ConnectionError)"
    },
    {
     "op": "if",
     "t": "is there a token?",
     "ref": "u-skip",
     "yes": [
      {
       "op": "io",
       "t": "create the Hub repo if needed",
       "ref": "u-skip",
       "code": "api.create_repo(HUB_REPO, repo_type=\"model\", exist_ok=True)"
      },
      {
       "op": "io",
       "t": "upload the whole `hub/` folder",
       "ref": "u-skip"
      },
      {
       "op": "io",
       "t": "print the repo URL",
       "ref": "u-skip"
      }
     ],
     "no": [
      {
       "op": "io",
       "t": "print: Upload skipped, the models stay in `hub/`",
       "ref": "u-skip"
      }
     ],
     "nl": "no (this run)"
    },
    {
     "op": "end",
     "t": "this run's six merged models stay in the notebook output"
    }
   ]
  },
  "f-norm": {
   "title": "norm · read_csv · strip_punct",
   "ref": "h-norm",
   "loc": "Training · Cell 5 = Inference · Cell 8 · norm(), read_csv(), strip_punct()",
   "steps": [
    {
     "op": "start",
     "t": "three small text helpers"
    },
    {
     "op": "do",
     "t": "`norm(s)`: split on any whitespace, join with one space",
     "ref": "h-norm",
     "code": "return \" \".join(s.split())"
    },
    {
     "op": "io",
     "t": "`read_csv(path)`: open as UTF-8, a BOM is dropped",
     "ref": "h-norm",
     "code": "with open(path, encoding=\"utf-8-sig\", newline=\"\") as f:"
    },
    {
     "op": "do",
     "t": "`read_csv`: return every row as a dict",
     "ref": "h-norm",
     "code": "return list(csv.DictReader(f))"
    },
    {
     "op": "do",
     "t": "`strip_punct(tok)`: strip `PUNCT` marks from both ends",
     "ref": "h-norm",
     "code": "return tok.strip(PUNCT)"
    },
    {
     "op": "end",
     "t": "each returns its value"
    }
   ]
  },
  "f-host": {
   "title": "host_clean(text, item)",
   "ref": "h-host",
   "loc": "Training · Cell 5 = Inference · Cell 8 · host_clean()",
   "steps": [
    {
     "op": "start",
     "t": "host_clean(text, item)"
    },
    {
     "op": "do",
     "t": "delete every copy of `item` as a plain substring",
     "ref": "h-host",
     "code": "return norm(text.replace(item, \"\"))"
    },
    {
     "op": "do",
     "t": "tidy the spaces with `norm`",
     "ref": "h-norm",
     "sub": "f-norm"
    },
    {
     "op": "end",
     "t": "return the clean text"
    }
   ]
  },
  "f-tokc": {
   "title": "token_candidates(text, items)",
   "ref": "h-tokc",
   "loc": "Training · Cell 5 = Inference · Cell 8 · token_candidates()",
   "steps": [
    {
     "op": "start",
     "t": "token_candidates(text, items)"
    },
    {
     "op": "do",
     "t": "strip punctuation from every token",
     "ref": "h-tokc",
     "code": "toks = [strip_punct(t) for t in text.split()]",
     "sub": "f-norm"
    },
    {
     "op": "loop",
     "t": "for each listed item d",
     "ref": "h-tokc",
     "code": "for d in items:",
     "body": [
      {
       "op": "do",
       "t": "split the item into its words",
       "ref": "h-tokc",
       "code": "seq = d.split()"
      },
      {
       "op": "if",
       "t": "do these words occur as consecutive whole tokens?",
       "ref": "h-tokc",
       "yes": [
        {
         "op": "do",
         "t": "keep the item",
         "ref": "h-tokc",
         "code": "out.append(d)"
        }
       ],
       "no": []
      }
     ]
    },
    {
     "op": "if",
     "t": "was any item kept?",
     "ref": "h-tokc",
     "yes": [
      {
       "op": "do",
       "t": "return the kept items",
       "ref": "h-tokc"
      }
     ],
     "no": [
      {
       "op": "do",
       "t": "fall back: items of 2+ letters found as substrings",
       "ref": "h-tokc",
       "code": "return out or [d for d in items if len(d) > 1 and d in text]"
      }
     ]
    },
    {
     "op": "end",
     "t": "return the list"
    }
   ]
  },
  "f-broken": {
   "title": "broken_tokens(text)",
   "ref": "h-broken",
   "loc": "Training · Cell 5 = Inference · Cell 8 · broken_tokens()",
   "steps": [
    {
     "op": "start",
     "t": "broken_tokens(text)"
    },
    {
     "op": "loop",
     "t": "for each token of the text",
     "ref": "h-broken",
     "body": [
      {
       "op": "if",
       "t": "does it start with a combining mark (Mn or Mc)?",
       "ref": "h-broken",
       "yes": [
        {
         "op": "do",
         "t": "keep it: a letter was deleted here",
         "ref": "h-broken"
        }
       ],
       "no": []
      }
     ]
    },
    {
     "op": "end",
     "t": "return the damaged tokens"
    }
   ]
  },
  "f-wer": {
   "title": "row_wer(ref, hyp) and edit_ops",
   "ref": "h-wer",
   "loc": "Training · Cell 5 = Inference · Cell 8 · edit_ops(), row_wer()",
   "steps": [
    {
     "op": "start",
     "t": "row_wer(ref, hyp)"
    },
    {
     "op": "do",
     "t": "split the reference into words",
     "ref": "h-wer",
     "code": "a = ref.split()"
    },
    {
     "op": "do",
     "t": "`edit_ops`: first row of the table is 0, 1, 2 … m",
     "ref": "h-wer",
     "code": "prev = list(range(m + 1))"
    },
    {
     "op": "loop",
     "t": "for each reference word i",
     "ref": "h-wer",
     "code": "for i in range(1, n + 1):",
     "body": [
      {
       "op": "do",
       "t": "the new row starts with i (all words deleted)",
       "ref": "h-wer",
       "code": "cur = [i] + [0] * m"
      },
      {
       "op": "loop",
       "t": "for each hypothesis word j",
       "ref": "h-wer",
       "code": "for j in range(1, m + 1):",
       "body": [
        {
         "op": "do",
         "t": "cheapest of deletion, insertion, substitution or match",
         "ref": "h-wer"
        }
       ]
      },
      {
       "op": "do",
       "t": "the new row becomes the previous row",
       "ref": "h-wer",
       "code": "prev = cur"
      }
     ]
    },
    {
     "op": "do",
     "t": "edits = last cell, divided by reference words (at least 1)",
     "ref": "h-wer",
     "code": "return edit_ops(a, hyp.split()) / max(1, len(a))"
    },
    {
     "op": "end",
     "t": "return the WER of this clip"
    }
   ]
  },
  "f-run": {
   "title": "is_item_run(words, items)",
   "ref": "h-run",
   "loc": "Training · Cell 5 = Inference · Cell 8 · is_item_run()",
   "steps": [
    {
     "op": "start",
     "t": "is_item_run(words, items)"
    },
    {
     "op": "loop",
     "t": "for each listed item, longest first",
     "ref": "h-run",
     "code": "for d in sorted(items, key=lambda x: -len(x.split())):",
     "body": [
      {
       "op": "do",
       "t": "split the item into its words",
       "ref": "h-run",
       "code": "seq = d.split()"
      },
      {
       "op": "if",
       "t": "are the words this item repeated a whole number of times?",
       "ref": "h-run",
       "yes": [
        {
         "op": "do",
         "t": "return the item",
         "ref": "h-run",
         "code": "return d"
        }
       ],
       "no": []
      }
     ]
    },
    {
     "op": "do",
     "t": "no item fits",
     "ref": "h-run",
     "code": "return None"
    },
    {
     "op": "end",
     "t": "return the item or None"
    }
   ]
  },
  "f-insert": {
   "title": "insert_at(words, x, gaps)",
   "ref": "h-run",
   "loc": "Training · Cell 5 = Inference · Cell 8 · insert_at()",
   "steps": [
    {
     "op": "start",
     "t": "insert_at(words, x, gaps)"
    },
    {
     "op": "do",
     "t": "copy the word list",
     "ref": "h-run",
     "code": "w = list(words)"
    },
    {
     "op": "loop",
     "t": "for each gap, from right to left",
     "ref": "h-run",
     "code": "for g in sorted(gaps, reverse=True):",
     "body": [
      {
       "op": "do",
       "t": "insert x before word number g",
       "ref": "h-run",
       "code": "w[g:g] = [x]"
      }
     ]
    },
    {
     "op": "end",
     "t": "return the words joined with spaces"
    }
   ]
  },
  "f-known": {
   "title": "known_originals(rows, train_refs, items)",
   "ref": "h-known",
   "loc": "Training · Cell 5 = Inference · Cell 8 · known_originals()",
   "steps": [
    {
     "op": "start",
     "t": "known_originals(rows, train_refs, items)"
    },
    {
     "op": "loop",
     "t": "for each test row",
     "ref": "h-known",
     "code": "for r in rows:",
     "body": [
      {
       "op": "do",
       "t": "training texts that reduce to its clean text",
       "ref": "h-trainm",
       "sub": "f-trainm"
      },
      {
       "op": "if",
       "t": "exactly one such text?",
       "ref": "h-known",
       "yes": [
        {
         "op": "do",
         "t": "known: same utterance in the training file",
         "ref": "h-known"
        }
       ],
       "no": []
      }
     ]
    },
    {
     "op": "do",
     "t": "keep the rows whose clean text has 5 or more words",
     "ref": "h-known"
    },
    {
     "op": "loop",
     "t": "for each pair (a, b) of those rows",
     "ref": "h-known",
     "code": "for i, a in enumerate(long_rows):\nfor b in long_rows[i + 1:]:",
     "body": [
      {
       "op": "if",
       "t": "do their lengths differ by more than 12 words?",
       "ref": "h-known",
       "yes": [
        {
         "op": "do",
         "t": "skip the pair",
         "ref": "h-known",
         "code": "continue"
        }
       ],
       "no": [
        {
         "op": "do",
         "t": "try to rebuild one original from both",
         "ref": "h-pair",
         "code": "p = pair_original(a[\"clean\"], b[\"clean\"], items)",
         "sub": "f-pair"
        },
        {
         "op": "if",
         "t": "rebuilt?",
         "ref": "h-pair",
         "yes": [
          {
           "op": "loop",
           "t": "for each of a and b",
           "ref": "h-known",
           "code": "for r in (a, b):",
           "body": [
            {
             "op": "do",
             "t": "known, unless the row is already known",
             "ref": "h-known"
            }
           ]
          }
         ],
         "no": []
        }
       ]
      }
     ]
    },
    {
     "op": "end",
     "t": "return {row id: (original, how it is known)}"
    }
   ]
  },
  "f-trainm": {
   "title": "train_matches(clean, train_refs, items)",
   "ref": "h-trainm",
   "loc": "Training · Cell 5 = Inference · Cell 8 · train_matches()",
   "steps": [
    {
     "op": "start",
     "t": "train_matches(clean, train_refs, items)"
    },
    {
     "op": "if",
     "t": "clean text shorter than 5 words?",
     "ref": "h-trainm",
     "yes": [
      {
       "op": "do",
       "t": "return no matches (a short match could be chance)",
       "ref": "h-trainm",
       "code": "return []"
      }
     ],
     "no": [
      {
       "op": "loop",
       "t": "for each training transcript t",
       "ref": "h-trainm",
       "code": "for t in train_refs:",
       "body": [
        {
         "op": "if",
         "t": "is t shorter than the clean text?",
         "ref": "h-trainm",
         "yes": [
          {
           "op": "do",
           "t": "skip t",
           "ref": "h-trainm",
           "code": "continue"
          }
         ],
         "no": [
          {
           "op": "do",
           "t": "try every listed item on t",
           "ref": "h-trainm",
           "sub": "f-trainm-t"
          }
         ]
        }
       ]
      }
     ]
    },
    {
     "op": "end",
     "t": "return the matches"
    }
   ]
  },
  "f-trainm-t": {
   "title": "train_matches: test one training text t",
   "ref": "h-trainm",
   "loc": "Training · Cell 5 = Inference · Cell 8 · train_matches(), inner loop",
   "steps": [
    {
     "op": "start",
     "t": "one training transcript t"
    },
    {
     "op": "loop",
     "t": "for each listed item d",
     "ref": "h-trainm",
     "code": "for d in items:",
     "body": [
      {
       "op": "if",
       "t": "d in t and d not in the clean text?",
       "ref": "h-trainm",
       "yes": [
        {
         "op": "do",
         "t": "delete d from t",
         "ref": "h-host",
         "sub": "f-host"
        },
        {
         "op": "if",
         "t": "does that give the clean text?",
         "ref": "h-trainm",
         "yes": [
          {
           "op": "do",
           "t": "record (t, d); go to the next t",
           "ref": "h-trainm",
           "code": "out.append((t, d))\nbreak"
          }
         ],
         "no": []
        }
       ],
       "no": []
      }
     ]
    },
    {
     "op": "end",
     "t": "next training transcript"
    }
   ]
  },
  "f-pair": {
   "title": "pair_original(ca, cb, items)",
   "ref": "h-pair",
   "loc": "Training · Cell 5 = Inference · Cell 8 · pair_original()",
   "steps": [
    {
     "op": "start",
     "t": "pair_original(ca, cb, items)"
    },
    {
     "op": "if",
     "t": "same text, or either text under 5 words?",
     "ref": "h-pair",
     "yes": [
      {
       "op": "do",
       "t": "return None",
       "ref": "h-pair",
       "code": "return None"
      }
     ],
     "no": [
      {
       "op": "do",
       "t": "try: ca lost item x, cb lost item y",
       "ref": "h-pair",
       "code": "p = _pair(ca, cb, items)",
       "sub": "f-pair2"
      },
      {
       "op": "if",
       "t": "found?",
       "ref": "h-pair",
       "yes": [
        {
         "op": "do",
         "t": "return (original, x, y)",
         "ref": "h-pair",
         "code": "return p"
        }
       ],
       "no": [
        {
         "op": "do",
         "t": "try the other way round",
         "ref": "h-pair",
         "code": "q = _pair(cb, ca, items)",
         "sub": "f-pair2"
        },
        {
         "op": "do",
         "t": "return it with the two items swapped, or None",
         "ref": "h-pair",
         "code": "return (q[0], q[2], q[1]) if q else None"
        }
       ]
      }
     ]
    },
    {
     "op": "end",
     "t": "return the result"
    }
   ]
  },
  "f-pair2": {
   "title": "_pair(ca, cb, items)",
   "ref": "h-pair",
   "loc": "Training · Cell 5 = Inference · Cell 8 · _pair()",
   "steps": [
    {
     "op": "start",
     "t": "_pair(ca, cb, items)"
    },
    {
     "op": "do",
     "t": "split both texts into words",
     "ref": "h-pair",
     "code": "ta, tb = ca.split(), cb.split()"
    },
    {
     "op": "loop",
     "t": "for each item x (the one ca lost)",
     "ref": "h-pair",
     "code": "for x in items:",
     "body": [
      {
       "op": "if",
       "t": "x still in ca, or x a single letter?",
       "ref": "h-pair",
       "yes": [
        {
         "op": "do",
         "t": "next x",
         "ref": "h-pair",
         "code": "continue"
        }
       ],
       "no": [
        {
         "op": "loop",
         "t": "for each item y (the one cb lost)",
         "ref": "h-pair",
         "code": "for y in items:",
         "body": [
          {
           "op": "if",
           "t": "y is x, or y still in cb?",
           "ref": "h-pair",
           "yes": [
            {
             "op": "do",
             "t": "next y",
             "ref": "h-pair",
             "code": "continue"
            }
           ],
           "no": [
            {
             "op": "do",
             "t": "test this (x, y)",
             "ref": "h-pair",
             "sub": "f-pairxy"
            }
           ]
          }
         ]
        }
       ]
      }
     ]
    },
    {
     "op": "end",
     "t": "no pair found: return None"
    }
   ]
  },
  "f-pairxy": {
   "title": "_pair: test one pair of items (x, y)",
   "ref": "h-pair",
   "loc": "Training · Cell 5 = Inference · Cell 8 · _pair(), inner loop",
   "steps": [
    {
     "op": "start",
     "t": "ca lost x, cb lost y?"
    },
    {
     "op": "do",
     "t": "how x looks inside cb (y deleted from it if y is a letter)",
     "ref": "h-pair",
     "code": "letter = len(y) == 1\nxb = x.replace(y, \"\") if letter else x"
    },
    {
     "op": "if",
     "t": "does that change the number of words of x?",
     "ref": "h-pair",
     "yes": [
      {
       "op": "do",
       "t": "next y",
       "ref": "h-pair",
       "code": "continue"
      }
     ],
     "no": [
      {
       "op": "do",
       "t": "remove every run of xb from cb; note the gaps",
       "ref": "h-pair",
       "code": "kept_b, gaps_b = drop_runs(tb, xb.split())",
       "sub": "f-drop"
      },
      {
       "op": "if",
       "t": "no run of xb in cb?",
       "ref": "h-pair",
       "yes": [
        {
         "op": "do",
         "t": "next y",
         "ref": "h-pair",
         "code": "continue"
        }
       ],
       "no": [
        {
         "op": "if",
         "t": "is y a single letter?",
         "ref": "h-pair",
         "yes": [
          {
           "op": "do",
           "t": "core of ca: its words with y deleted",
           "ref": "h-pair",
           "code": "dmg = [t.replace(y, \"\") for t in ta]"
          }
         ],
         "no": [
          {
           "op": "if",
           "t": "is y missing from ca?",
           "ref": "h-pair",
           "yes": [
            {
             "op": "do",
             "t": "next y",
             "ref": "h-pair",
             "code": "continue"
            }
           ],
           "no": [
            {
             "op": "do",
             "t": "core of ca: drop every run of y",
             "ref": "h-pair"
            }
           ]
          }
         ]
        },
        {
         "op": "if",
         "t": "core of ca differs from what is left of cb?",
         "ref": "h-pair",
         "yes": [
          {
           "op": "do",
           "t": "next y",
           "ref": "h-pair",
           "code": "continue"
          }
         ],
         "no": [
          {
           "op": "loop",
           "t": "for each gap noted in cb, right to left",
           "ref": "h-pair",
           "code": "for g in sorted(gaps_b, reverse=True):",
           "body": [
            {
             "op": "do",
             "t": "insert the words of x at that place in ca",
             "ref": "h-pair",
             "code": "out[at:at] = x.split()"
            }
           ]
          },
          {
           "op": "do",
           "t": "join the words: the rebuilt original",
           "ref": "h-pair",
           "code": "orig = \" \".join(out)"
          },
          {
           "op": "do",
           "t": "check: delete x, and y, from the rebuilt text",
           "ref": "h-host",
           "sub": "f-host"
          },
          {
           "op": "if",
           "t": "gives back ca and cb?",
           "ref": "h-pair",
           "yes": [
            {
             "op": "do",
             "t": "return (original, x, y)",
             "ref": "h-pair",
             "code": "return orig, x, y"
            }
           ],
           "no": [
            {
             "op": "do",
             "t": "next y",
             "ref": "h-pair"
            }
           ]
          }
         ]
        }
       ]
      }
     ]
    },
    {
     "op": "end",
     "t": "back to the loop over y"
    }
   ]
  },
  "f-drop": {
   "title": "drop_runs(tokens, seq)",
   "ref": "h-pair",
   "loc": "Training · Cell 5 = Inference · Cell 8 · drop_runs()",
   "steps": [
    {
     "op": "start",
     "t": "drop_runs(tokens, seq)"
    },
    {
     "op": "do",
     "t": "empty kept list and gap list; start at token 0",
     "ref": "h-pair",
     "code": "kept, gaps, i, n = [], [], 0, len(seq)"
    },
    {
     "op": "loop",
     "t": "while tokens are left",
     "ref": "h-pair",
     "code": "while i < len(tokens):",
     "body": [
      {
       "op": "if",
       "t": "does a run of seq start here?",
       "ref": "h-pair",
       "yes": [
        {
         "op": "do",
         "t": "note the gap; jump over the run",
         "ref": "h-pair",
         "code": "gaps.append(len(kept))\ni += n"
        }
       ],
       "no": [
        {
         "op": "do",
         "t": "keep this token; move on by one",
         "ref": "h-pair",
         "code": "kept.append(tokens[i])\ni += 1"
        }
       ]
      }
     ]
    },
    {
     "op": "end",
     "t": "return (kept tokens, gaps)"
    }
   ]
  },
  "f-viol": {
   "title": "violations(tok) · is_cons · needs_cons",
   "ref": "h-deva",
   "loc": "Training · Cell 5 = Inference · Cell 8 · violations(), is_cons(), needs_cons()",
   "steps": [
    {
     "op": "start",
     "t": "violations(tok)"
    },
    {
     "op": "do",
     "t": "`is_cons`: a consonant, U+0915–0939 or U+0958–095F",
     "ref": "h-deva",
     "code": "return 0x0915 <= ord(ch) <= 0x0939 or 0x0958 <= ord(ch) <= 0x095F"
    },
    {
     "op": "do",
     "t": "`needs_cons`: vowel sign, virama or nukta",
     "ref": "h-deva",
     "code": "return o == 0x093C or 0x093E <= o <= 0x094D or 0x0962 <= o <= 0x0963"
    },
    {
     "op": "loop",
     "t": "for each character of the token",
     "ref": "h-deva",
     "code": "for i, ch in enumerate(tok):",
     "body": [
      {
       "op": "if",
       "t": "is it the first character?",
       "ref": "h-deva",
       "yes": [
        {
         "op": "if",
         "t": "is it a Devanagari sign (`is_deva_mark`)?",
         "ref": "h-deva",
         "yes": [
          {
           "op": "do",
           "t": "count one violation",
           "ref": "h-deva",
           "code": "n += is_deva_mark(ch)"
          }
         ],
         "no": []
        }
       ],
       "no": [
        {
         "op": "if",
         "t": "needs a consonant, but no consonant or nukta before it?",
         "ref": "h-deva",
         "yes": [
          {
           "op": "do",
           "t": "count one violation",
           "ref": "h-deva",
           "code": "n += 1"
          }
         ],
         "no": []
        }
       ]
      }
     ]
    },
    {
     "op": "end",
     "t": "return the count (0 = could be a real Hindi word)"
    }
   ]
  },
  "f-sfix": {
   "title": "structural_fix(tok, d)",
   "ref": "h-sfix",
   "loc": "Training · Cell 5 = Inference · Cell 8 · structural_fix()",
   "steps": [
    {
     "op": "start",
     "t": "structural_fix(tok, d)"
    },
    {
     "op": "do",
     "t": "is the deleted letter d a consonant?",
     "ref": "h-sfix",
     "code": "d_cons = is_cons(d)"
    },
    {
     "op": "loop",
     "t": "for each character of the token",
     "ref": "h-sfix",
     "code": "for i, ch in enumerate(tok):",
     "body": [
      {
       "op": "if",
       "t": "is it the first character?",
       "ref": "h-sfix",
       "yes": [
        {
         "op": "if",
         "t": "a sign that d can carry?",
         "ref": "h-sfix",
         "yes": [
          {
           "op": "do",
           "t": "put d in front; count a repair",
           "ref": "h-sfix",
           "code": "out.append(d)\nfixed += 1"
          }
         ],
         "no": []
        }
       ],
       "no": [
        {
         "op": "if",
         "t": "needs a consonant, has none, and d is one?",
         "ref": "h-sfix",
         "yes": [
          {
           "op": "do",
           "t": "put d in front; count a repair",
           "ref": "h-sfix",
           "code": "out.append(d)\nfixed += 1"
          }
         ],
         "no": []
        }
       ]
      },
      {
       "op": "do",
       "t": "copy the character",
       "ref": "h-sfix",
       "code": "out.append(ch)"
      }
     ]
    },
    {
     "op": "end",
     "t": "return (repaired token, number of repairs)"
    }
   ]
  },
  "f-tr": {
   "title": "TextRestorer(originals, items): build",
   "ref": "h-tr",
   "loc": "Training · Cell 5 = Inference · Cell 8 · TextRestorer.__init__",
   "steps": [
    {
     "op": "start",
     "t": "TextRestorer(originals, items, alpha=0.05)"
    },
    {
     "op": "do",
     "t": "count every training word (`vocab`) and the total",
     "ref": "h-tr-init",
     "code": "self.vocab = Counter(w for t in originals for w in t.split())"
    },
    {
     "op": "loop",
     "t": "for each listed item d",
     "ref": "h-tr-init",
     "code": "for d in items:",
     "body": [
      {
       "op": "if",
       "t": "does d contain a space?",
       "ref": "h-tr-init",
       "yes": [
        {
         "op": "do",
         "t": "skip: only one-word items get a map",
         "ref": "h-tr-init",
         "code": "continue"
        }
       ],
       "no": [
        {
         "op": "loop",
         "t": "for each training word w",
         "ref": "h-tr-init",
         "code": "for w, c in self.vocab.items():",
         "body": [
          {
           "op": "if",
           "t": "does w contain d?",
           "ref": "h-tr-init",
           "yes": [
            {
             "op": "do",
             "t": "map: w without d → w (count c)",
             "ref": "h-tr-init",
             "code": "m[w.replace(d, \"\")][w] += c"
            }
           ],
           "no": []
          }
         ]
        },
        {
         "op": "do",
         "t": "store the map of d",
         "ref": "h-tr-init",
         "code": "self.maps[d] = m"
        }
       ]
      }
     ]
    },
    {
     "op": "loop",
     "t": "for each training transcript",
     "ref": "h-tr-init",
     "code": "for t in originals:",
     "body": [
      {
       "op": "do",
       "t": "strip punctuation from its tokens",
       "ref": "h-norm",
       "sub": "f-norm"
      },
      {
       "op": "if",
       "t": "is every token a word of some listed item?",
       "ref": "h-tr-init",
       "yes": [
        {
         "op": "do",
         "t": "count its first token",
         "ref": "h-tr-init",
         "code": "pure[toks[0]] += 1"
        }
       ],
       "no": []
      }
     ]
    },
    {
     "op": "do",
     "t": "`empty_guess` = the most counted token",
     "ref": "h-tr-init",
     "code": "self.empty_guess = pure.most_common(1)[0][0]"
    },
    {
     "op": "end",
     "t": "the restorer is ready"
    }
   ]
  },
  "f-bestform": {
   "title": "lp(w) · best_form(tok, d)",
   "ref": "h-tr-lp",
   "loc": "Training · Cell 5 = Inference · Cell 8 · TextRestorer.lp(), best_form()",
   "steps": [
    {
     "op": "start",
     "t": "best_form(tok, d)"
    },
    {
     "op": "do",
     "t": "training words that become tok when d is deleted",
     "ref": "h-tr-lp",
     "code": "cands = self.maps[d].get(tok)"
    },
    {
     "op": "if",
     "t": "any such word?",
     "ref": "h-tr-lp",
     "yes": [
      {
       "op": "do",
       "t": "take the most frequent one, w",
       "ref": "h-tr-lp",
       "code": "w, _ = cands.most_common(1)[0]"
      },
      {
       "op": "do",
       "t": "gain = lp(w) − lp(tok), smoothed log frequencies",
       "ref": "h-tr-lp",
       "code": "gain = self.lp(w) - self.lp(tok)"
      },
      {
       "op": "if",
       "t": "is the gain positive?",
       "ref": "h-tr-lp",
       "yes": [
        {
         "op": "do",
         "t": "return (w, gain)",
         "ref": "h-tr-lp"
        }
       ],
       "no": [
        {
         "op": "do",
         "t": "return (tok, 0)",
         "ref": "h-tr-lp"
        }
       ]
      }
     ],
     "no": [
      {
       "op": "do",
       "t": "keep tok, gain 0",
       "ref": "h-tr-lp",
       "code": "return tok, 0.0"
      }
     ]
    },
    {
     "op": "end",
     "t": "return (word, gain)"
    }
   ]
  },
  "f-restore": {
   "title": "restore_info(clean, min_gain=8.0)",
   "ref": "h-tr-restore",
   "loc": "Training · Cell 5 = Inference · Cell 8 · TextRestorer.restore_info()",
   "steps": [
    {
     "op": "start",
     "t": "restore_info(clean, min_gain=8.0)"
    },
    {
     "op": "do",
     "t": "count the impossible spots in the clean text",
     "ref": "h-deva",
     "code": "n_viol = sum(violations(t) for t in clean.split())",
     "sub": "f-viol"
    },
    {
     "op": "do",
     "t": "best so far: gain 0, unchanged text, no item",
     "ref": "h-tr-restore",
     "code": "best = (0.0, clean, None)"
    },
    {
     "op": "loop",
     "t": "for each one-word item d",
     "ref": "h-tr-restore",
     "code": "for d in self.maps:",
     "body": [
      {
       "op": "if",
       "t": "is d still in the clean text?",
       "ref": "h-tr-restore",
       "yes": [
        {
         "op": "do",
         "t": "skip d: the deleted item cannot remain",
         "ref": "h-tr-restore",
         "code": "continue"
        }
       ],
       "no": [
        {
         "op": "if",
         "t": "impossible spots found, and d longer than a letter?",
         "ref": "h-tr-restore",
         "yes": [
          {
           "op": "do",
           "t": "skip d: only a letter leaves such spots",
           "ref": "h-tr-restore",
           "code": "continue"
          }
         ],
         "no": [
          {
           "op": "do",
           "t": "rebuild every token for this d",
           "ref": "h-tr-restore",
           "sub": "f-restore-d"
          }
         ]
        }
       ]
      }
     ]
    },
    {
     "op": "if",
     "t": "impossible spots, and a letter was chosen?",
     "ref": "h-tr-restore",
     "yes": [
      {
       "op": "do",
       "t": "return (rebuilt text, letter), whatever the gain",
       "ref": "h-tr-restore",
       "code": "return best[1], best[2]"
      }
     ],
     "no": [
      {
       "op": "if",
       "t": "best gain at least 8 (`min_gain`)?",
       "ref": "h-tr-restore",
       "yes": [
        {
         "op": "do",
         "t": "return (rebuilt text, item)",
         "ref": "h-tr-restore"
        }
       ],
       "no": [
        {
         "op": "do",
         "t": "return (clean, None): leave the text",
         "ref": "h-tr-restore"
        }
       ]
      }
     ]
    },
    {
     "op": "end",
     "t": "return (text, item or None)"
    }
   ]
  },
  "f-restore-d": {
   "title": "restore_info: rebuild the text for one item d",
   "ref": "h-tr-restore",
   "loc": "Training · Cell 5 = Inference · Cell 8 · restore_info(), inner loop",
   "steps": [
    {
     "op": "start",
     "t": "try item d"
    },
    {
     "op": "loop",
     "t": "for each token t of the clean text",
     "ref": "h-tr-restore",
     "code": "for t in clean.split():",
     "body": [
      {
       "op": "do",
       "t": "dictionary form of t if d was lost from it",
       "ref": "h-tr-lp",
       "code": "w, g = self.best_form(t, d)",
       "sub": "f-bestform"
      },
      {
       "op": "if",
       "t": "is d a single letter?",
       "ref": "h-tr-restore",
       "yes": [
        {
         "op": "do",
         "t": "count impossible spots in w",
         "ref": "h-deva",
         "sub": "f-viol"
        },
        {
         "op": "if",
         "t": "any left?",
         "ref": "h-tr-restore",
         "yes": [
          {
           "op": "do",
           "t": "repair by structure",
           "ref": "h-sfix",
           "code": "w2, k = structural_fix(t, d)",
           "sub": "f-sfix"
          },
          {
           "op": "if",
           "t": "repaired at least one spot?",
           "ref": "h-tr-restore",
           "yes": [
            {
             "op": "do",
             "t": "use it; gain 8 per repair",
             "ref": "h-tr-restore",
             "code": "w, g = w2, self.STRUCT_GAIN * k"
            }
           ],
           "no": []
          }
         ],
         "no": []
        }
       ],
       "no": []
      },
      {
       "op": "do",
       "t": "add w, its gain, and whether it changed",
       "ref": "h-tr-restore"
      }
     ]
    },
    {
     "op": "if",
     "t": "something changed, and the gain beats the best?",
     "ref": "h-tr-restore",
     "yes": [
      {
       "op": "do",
       "t": "keep (gain, text, d) as the best",
       "ref": "h-tr-restore",
       "code": "best = (gain, \" \".join(out), d)"
      }
     ],
     "no": []
    },
    {
     "op": "end",
     "t": "next item d"
    }
   ]
  },
  "f-pd": {
   "title": "probe_decide(rec): one model",
   "ref": "h-pd",
   "loc": "Training · Cell 5 = Inference · Cell 8 · probe_decide()",
   "steps": [
    {
     "op": "start",
     "t": "probe_decide(rec, tau_long=0.0, tau2=5.0, short_words=8)"
    },
    {
     "op": "do",
     "t": "the text to insert into: repaired `base` or `clean`",
     "ref": "h-pd",
     "code": "base = rec.get(\"base\", rec[\"clean\"])"
    },
    {
     "op": "if",
     "t": "no candidates were scored?",
     "ref": "h-pd",
     "yes": [
      {
       "op": "do",
       "t": "return base",
       "ref": "h-pd",
       "code": "return base"
      }
     ],
     "no": [
      {
       "op": "do",
       "t": "best candidate (item, gap, score)",
       "ref": "h-pd",
       "code": "x, g, s = max(rec[\"cand\"], key=lambda c: c[2])"
      },
      {
       "op": "if",
       "t": "more than 8 words, and best ≤ S0 + tau_long?",
       "ref": "h-pd-short",
       "yes": [
        {
         "op": "do",
         "t": "return base unchanged",
         "ref": "h-pd-short",
         "code": "return base"
        }
       ],
       "no": [
        {
         "op": "do",
         "t": "insert the best item at its gap",
         "ref": "h-run",
         "code": "best_text, best_s = insert_at(words, x, [g]), s",
         "sub": "f-insert"
        },
        {
         "op": "loop",
         "t": "for each extra-copy candidate (`cand2`)",
         "ref": "h-pd-tau2",
         "code": "for x2, gs, s2 in rec.get(\"cand2\", []):",
         "body": [
          {
           "op": "if",
           "t": "does it beat the current best by more than 5?",
           "ref": "h-pd-tau2",
           "yes": [
            {
             "op": "do",
             "t": "take it",
             "ref": "h-run",
             "code": "best_text, best_s = insert_at(words, x2, gs), s2",
             "sub": "f-insert"
            }
           ],
           "no": []
          }
         ]
        },
        {
         "op": "do",
         "t": "return the best text",
         "ref": "h-pd",
         "code": "return best_text"
        }
       ]
      }
     ]
    },
    {
     "op": "end",
     "t": "return the restored row"
    }
   ]
  },
  "f-ed": {
   "title": "ensemble_decide(recs): models added",
   "ref": "h-ed",
   "loc": "Training · Cell 5 = Inference · Cell 8 · ensemble_decide()",
   "steps": [
    {
     "op": "start",
     "t": "ensemble_decide(recs, tau_long=0.0, short_words=8)"
    },
    {
     "op": "do",
     "t": "the text to insert into, from the first model",
     "ref": "h-ed",
     "code": "base = recs[0].get(\"base\", recs[0][\"clean\"])"
    },
    {
     "op": "loop",
     "t": "for each model's record",
     "ref": "h-ed",
     "code": "for r in recs:",
     "body": [
      {
       "op": "loop",
       "t": "for each candidate (item, gap, score)",
       "ref": "h-ed",
       "code": "for x, g, s in r.get(\"cand\", []):",
       "body": [
        {
         "op": "do",
         "t": "add its gain over the unchanged text; count it",
         "ref": "h-ed",
         "code": "tot[(x, g)] += s - r[\"S0\"]\nseen[(x, g)] += 1"
        }
       ]
      }
     ]
    },
    {
     "op": "do",
     "t": "keep only candidates that every model scored",
     "ref": "h-ed-full",
     "code": "full = {c: v for c, v in tot.items() if seen[c] == len(recs)}"
    },
    {
     "op": "if",
     "t": "none left?",
     "ref": "h-ed-full",
     "yes": [
      {
       "op": "do",
       "t": "fall back to the first model's `probe_decide`",
       "ref": "h-pd",
       "sub": "f-pd"
      }
     ],
     "no": [
      {
       "op": "do",
       "t": "the candidate with the largest summed gain",
       "ref": "h-ed",
       "code": "(x, g), v = max(full.items(), key=lambda kv: kv[1])"
      },
      {
       "op": "if",
       "t": "more than 8 words, and summed gain ≤ 0?",
       "ref": "h-ed",
       "yes": [
        {
         "op": "do",
         "t": "return base unchanged",
         "ref": "h-ed",
         "code": "return base"
        }
       ],
       "no": [
        {
         "op": "do",
         "t": "insert that item at its gap",
         "ref": "h-run",
         "code": "return insert_at(words, x, [g])",
         "sub": "f-insert"
        }
       ]
      }
     ]
    },
    {
     "op": "end",
     "t": "return the restored row"
    }
   ]
  },
  "f-pp": {
   "title": "panel_pick(score_lists, texts, prior, items)",
   "ref": "h-pp",
   "loc": "Training · Cell 5 = Inference · Cell 8 · panel_pick()",
   "steps": [
    {
     "op": "start",
     "t": "panel_pick(score_lists, texts, prior, items)"
    },
    {
     "op": "do",
     "t": "total count of filler-only training transcripts",
     "ref": "h-pp-prior",
     "code": "tot = sum(prior.values())"
    },
    {
     "op": "loop",
     "t": "for each panel text",
     "ref": "h-pp",
     "body": [
      {
       "op": "do",
       "t": "is it one listed item repeated?",
       "ref": "h-run",
       "sub": "f-run"
      },
      {
       "op": "if",
       "t": "an item run?",
       "ref": "h-pp",
       "yes": [
        {
         "op": "do",
         "t": "keep it as a choice",
         "ref": "h-pp"
        }
       ],
       "no": []
      },
      {
       "op": "do",
       "t": "mean of its scores over the models",
       "ref": "h-pp"
      }
     ]
    },
    {
     "op": "do",
     "t": "best: mean + log((count + 0.5) / (total + 0.5 × N))",
     "ref": "h-pp-prior"
    },
    {
     "op": "end",
     "t": "return that text"
    }
   ]
  },
  "f-gpu": {
   "title": "free_gpu()",
   "ref": "s-dev",
   "loc": "Training · Cell 18 = Inference · Cell 11 · free_gpu()",
   "steps": [
    {
     "op": "start",
     "t": "free_gpu()"
    },
    {
     "op": "do",
     "t": "collect unused Python objects",
     "ref": "s-dev",
     "code": "gc.collect()"
    },
    {
     "op": "if",
     "t": "running on a GPU?",
     "ref": "s-dev",
     "yes": [
      {
       "op": "do",
       "t": "return cached GPU memory to the pool",
       "ref": "s-dev",
       "code": "torch.cuda.empty_cache()"
      }
     ],
     "no": []
    },
    {
     "op": "end",
     "t": "memory freed"
    }
   ]
  },
  "f-load16k": {
   "title": "load16k(path)",
   "ref": "s-load",
   "loc": "Training · Cell 18 = Inference · Cell 11 · load16k()",
   "steps": [
    {
     "op": "start",
     "t": "load16k(path)"
    },
    {
     "op": "io",
     "t": "read the wav as float32, always 2-D",
     "ref": "s-load",
     "code": "wav, sr = sf.read(path, dtype=\"float32\", always_2d=True)"
    },
    {
     "op": "do",
     "t": "average the channels: mono",
     "ref": "s-load",
     "code": "wav = wav.mean(1)"
    },
    {
     "op": "if",
     "t": "is the sample rate not 16 kHz?",
     "ref": "s-load",
     "yes": [
      {
       "op": "do",
       "t": "resample to 16 kHz with torchaudio",
       "ref": "s-load"
      }
     ],
     "no": [],
     "yl": "yes (every clip here is 44.1 kHz)"
    },
    {
     "op": "end",
     "t": "return a contiguous float32 array"
    }
   ]
  },
  "f-scinit": {
   "title": "Scorer(model, proc): __init__ · text_ids",
   "ref": "s-init",
   "loc": "Training · Cell 18 = Inference · Cell 11 · Scorer.__init__(), text_ids()",
   "steps": [
    {
     "op": "start",
     "t": "Scorer(model, proc, lang=\"hi\")"
    },
    {
     "op": "do",
     "t": "keep the model, processor and tokenizer",
     "ref": "s-init",
     "code": "self.model, self.proc, self.tok = model, proc, proc.tokenizer"
    },
    {
     "op": "do",
     "t": "id of end-of-text (also used as padding)",
     "ref": "s-init",
     "code": "self.eot = ids(\"<|endoftext|>\")"
    },
    {
     "op": "do",
     "t": "prefix: start, Hindi, transcribe, no timestamps",
     "ref": "s-init"
    },
    {
     "op": "do",
     "t": "longest decoder input: 448 tokens",
     "ref": "s-init"
    },
    {
     "op": "do",
     "t": "empty caches: encoder outputs, first-word ids",
     "ref": "s-init",
     "code": "self.enc = {}\nself.first = {}"
    },
    {
     "op": "do",
     "t": "`text_ids(text)`: token ids without special tokens",
     "ref": "s-init",
     "code": "return self.tok(text, add_special_tokens=False).input_ids"
    },
    {
     "op": "end",
     "t": "the scorer is ready"
    }
   ]
  },
  "f-logits": {
   "title": "logits(enc, inp): one decoder pass",
   "ref": "s-cache",
   "loc": "Training · Cell 18 = Inference · Cell 11 · Scorer.logits(), amp()",
   "steps": [
    {
     "op": "start",
     "t": "logits(enc, inp, use_cache=False)"
    },
    {
     "op": "do",
     "t": "`amp()`: fp16 autocast when on the GPU",
     "ref": "s-dev",
     "code": "with amp():"
    },
    {
     "op": "do",
     "t": "decoder forward on the given encoder output",
     "ref": "s-cache"
    },
    {
     "op": "end",
     "t": "return logits: rows × positions × vocabulary"
    }
   ]
  },
  "f-cache": {
   "title": "cache_encoder(ids, audio_path, bs=16)",
   "ref": "s-cache",
   "loc": "Training · Cell 18 = Inference · Cell 11 · Scorer.cache_encoder()",
   "steps": [
    {
     "op": "start",
     "t": "cache_encoder(ids, audio_path, bs=16)"
    },
    {
     "op": "do",
     "t": "eval mode, no gradients",
     "ref": "s-cache",
     "code": "self.model.eval()"
    },
    {
     "op": "loop",
     "t": "for each batch of 16 clip ids",
     "ref": "s-cache",
     "code": "for s in range(0, len(ids), bs):",
     "body": [
      {
       "op": "do",
       "t": "drop the clips already cached",
       "ref": "s-cache",
       "code": "chunk = [i for i in ids[s:s + bs] if i not in self.enc]"
      },
      {
       "op": "if",
       "t": "nothing left in the batch?",
       "ref": "s-cache",
       "yes": [
        {
         "op": "do",
         "t": "next batch",
         "ref": "s-cache",
         "code": "continue"
        }
       ],
       "no": [
        {
         "op": "loop",
         "t": "for each clip of the batch",
         "ref": "s-cache",
         "body": [
          {
           "op": "do",
           "t": "read its audio at 16 kHz mono",
           "ref": "s-load",
           "sub": "f-load16k"
          }
         ]
        },
        {
         "op": "do",
         "t": "log-Mel features, padded to the 30 s window",
         "ref": "s-cache"
        },
        {
         "op": "do",
         "t": "run the encoder in fp16",
         "ref": "s-cache",
         "code": "with amp():"
        },
        {
         "op": "loop",
         "t": "for each clip of the batch",
         "ref": "s-cache",
         "code": "for i, x in zip(chunk, e):",
         "body": [
          {
           "op": "do",
           "t": "keep its output in fp16 on the CPU",
           "ref": "s-cache",
           "code": "self.enc[i] = x.to(torch.float16).cpu()"
          }
         ]
        },
        {
         "op": "if",
         "t": "batch start a multiple of `log_every`?",
         "ref": "s-cache",
         "yes": [
          {
           "op": "io",
           "t": "print progress",
           "ref": "s-cache"
          }
         ],
         "no": []
        }
       ]
      }
     ]
    },
    {
     "op": "end",
     "t": "every clip has a cached encoder output"
    }
   ]
  },
  "f-score": {
   "title": "score_texts(enc_one, texts)",
   "ref": "s-score",
   "loc": "Training · Cell 18 = Inference · Cell 11 · Scorer.score_texts()",
   "steps": [
    {
     "op": "start",
     "t": "score_texts(enc_one, texts, bs=64, token_budget=4000)"
    },
    {
     "op": "loop",
     "t": "for each text",
     "ref": "s-score",
     "body": [
      {
       "op": "do",
       "t": "prefix + text ids (cut to fit 448) + EOT",
       "ref": "s-score"
      }
     ]
    },
    {
     "op": "do",
     "t": "batch size = 4000 // longest, between 2 and 64",
     "ref": "s-sc-budget",
     "code": "bs = max(2, min(bs, token_budget // longest))"
    },
    {
     "op": "loop",
     "t": "for each batch of sequences",
     "ref": "s-score",
     "code": "for s in range(0, len(seqs_all), bs):",
     "body": [
      {
       "op": "do",
       "t": "fill a tensor with EOT: padding, no mask",
       "ref": "s-sc-pad",
       "code": "inp = torch.full((len(seqs), L), self.eot, device=DEV)"
      },
      {
       "op": "loop",
       "t": "for each sequence",
       "ref": "s-sc-pad",
       "body": [
        {
         "op": "do",
         "t": "copy its ids in from the left",
         "ref": "s-sc-pad",
         "code": "inp[i, :len(q)] = torch.tensor(q, device=DEV)"
        }
       ]
      },
      {
       "op": "do",
       "t": "decoder reads inp[:, :-1]; same audio for every row",
       "ref": "s-sc-tf",
       "sub": "f-logits"
      },
      {
       "op": "do",
       "t": "log_softmax; take the log-prob of each next token",
       "ref": "s-sc-tf",
       "code": "tl = lp.gather(2, inp[:, 1:, None])[:, :, 0]"
      },
      {
       "op": "loop",
       "t": "for each sequence",
       "ref": "s-sc-sum",
       "body": [
        {
         "op": "do",
         "t": "sum from the first text token up to EOT",
         "ref": "s-sc-sum",
         "code": "res.append(tl[i, len(self.prefix) - 1:len(q) - 1].sum().item())"
        }
       ]
      }
     ]
    },
    {
     "op": "end",
     "t": "return one log P(text | audio) per text"
    }
   ]
  },
  "f-greedy": {
   "title": "greedy(ids, bs=16, max_new=380)",
   "ref": "s-greedy",
   "loc": "Training · Cell 18 = Inference · Cell 11 · Scorer.greedy()",
   "steps": [
    {
     "op": "start",
     "t": "greedy(ids, bs=16, max_new=380)"
    },
    {
     "op": "loop",
     "t": "for each batch of 16 clips",
     "ref": "s-greedy",
     "code": "for s in range(0, len(ids), bs):",
     "body": [
      {
       "op": "do",
       "t": "cached encoder outputs to the GPU (`enc_batch`)",
       "ref": "s-cache",
       "code": "enc = self.enc_batch(chunk)"
      },
      {
       "op": "do",
       "t": "start every row with the 4-token prefix",
       "ref": "s-greedy",
       "code": "cur = torch.tensor([self.prefix] * b, device=DEV)"
      },
      {
       "op": "loop",
       "t": "for up to 380 steps",
       "ref": "s-greedy",
       "body": [
        {
         "op": "do",
         "t": "one decoder step, reusing the key/value cache",
         "ref": "s-greedy"
        },
        {
         "op": "do",
         "t": "block the special ids after EOT; take the top token",
         "ref": "s-greedy",
         "code": "logits[:, self.eot + 1:] = -float(\"inf\")\nnxt = logits.argmax(-1)"
        },
        {
         "op": "loop",
         "t": "for each row",
         "ref": "s-greedy",
         "body": [
          {
           "op": "if",
           "t": "row not done, and the token is not EOT?",
           "ref": "s-greedy",
           "yes": [
            {
             "op": "do",
             "t": "append the token",
             "ref": "s-greedy",
             "code": "outs[i].append(nxt[i].item())"
            }
           ],
           "no": []
          }
         ]
        },
        {
         "op": "do",
         "t": "rows that produced EOT are done",
         "ref": "s-greedy",
         "code": "done |= nxt == self.eot"
        },
        {
         "op": "if",
         "t": "are all rows done?",
         "ref": "s-greedy",
         "yes": [
          {
           "op": "do",
           "t": "stop",
           "ref": "s-greedy",
           "code": "break"
          }
         ],
         "no": [
          {
           "op": "do",
           "t": "feed only the new token",
           "ref": "s-greedy",
           "code": "cur = nxt[:, None]"
          }
         ]
        }
       ]
      },
      {
       "op": "loop",
       "t": "for each clip of the batch",
       "ref": "s-greedy",
       "body": [
        {
         "op": "do",
         "t": "decode the ids; tidy the spaces",
         "ref": "s-greedy"
        }
       ]
      }
     ]
    },
    {
     "op": "do",
     "t": "free GPU memory",
     "ref": "s-dev",
     "sub": "f-gpu"
    },
    {
     "op": "end",
     "t": "return {clip id: transcript}"
    }
   ]
  },
  "f-probe": {
   "title": "probe(clip_id, clean, restorer, items)",
   "ref": "s-probe",
   "loc": "Training · Cell 18 = Inference · Cell 11 · Scorer.probe()",
   "steps": [
    {
     "op": "start",
     "t": "probe(clip_id, clean, restorer, items, orig=None)"
    },
    {
     "op": "do",
     "t": "start the record: id and clean text",
     "ref": "s-probe",
     "code": "rec = {\"id\": clip_id, \"clean\": clean}"
    },
    {
     "op": "if",
     "t": "is the clean text empty?",
     "ref": "s-probe",
     "yes": [
      {
       "op": "do",
       "t": "mark it empty and return (the panel handles it)",
       "ref": "s-probe",
       "code": "rec[\"empty\"] = True"
      }
     ],
     "no": [
      {
       "op": "do",
       "t": "text-only repair first",
       "ref": "h-tr-restore",
       "code": "base_text, d_letter = restorer.restore_info(clean)",
       "sub": "f-restore"
      },
      {
       "op": "if",
       "t": "were damaged words rebuilt (a letter found)?",
       "ref": "s-pr-feas",
       "yes": [
        {
         "op": "do",
         "t": "feasible: that letter once, twice or three times",
         "ref": "s-pr-feas"
        }
       ],
       "no": [
        {
         "op": "do",
         "t": "feasible: every item not in the clean text",
         "ref": "s-pr-feas",
         "code": "feas = [x for x in items if x not in clean]"
        }
       ]
      },
      {
       "op": "if",
       "t": "nothing feasible?",
       "ref": "s-pr-feas",
       "yes": [
        {
         "op": "do",
         "t": "return the record without candidates",
         "ref": "s-pr-feas",
         "code": "return rec"
        }
       ],
       "no": [
        {
         "op": "do",
         "t": "build and score the candidates",
         "ref": "s-probe",
         "sub": "f-probe-score"
        }
       ]
      }
     ]
    },
    {
     "op": "end",
     "t": "return the record"
    }
   ]
  },
  "f-probe-score": {
   "title": "probe: build and score the candidates",
   "ref": "s-probe",
   "loc": "Training · Cell 18 = Inference · Cell 11 · Scorer.probe(), main part",
   "steps": [
    {
     "op": "start",
     "t": "candidates for one row"
    },
    {
     "op": "do",
     "t": "this clip's encoder output to the GPU",
     "ref": "s-pr-tok",
     "code": "enc = self.enc[clip_id][None].to(DEV)"
    },
    {
     "op": "do",
     "t": "tokenise word by word; note where each word starts",
     "ref": "s-pr-tok"
    },
    {
     "op": "do",
     "t": "one decoder pass over the unchanged text",
     "ref": "s-pr-tok",
     "sub": "f-logits"
    },
    {
     "op": "do",
     "t": "S0 = log P(unchanged text | audio)",
     "ref": "s-pr-tok",
     "code": "rec[\"S0\"] = round(tl[len(self.prefix) - 1:].sum().item(), 3)"
    },
    {
     "op": "do",
     "t": "suspicion of each gap: best item start minus next word",
     "ref": "s-pr-prop",
     "code": "prop = {g: max(first(x, g) for x in feas) - nxt[g] for g in gaps}"
    },
    {
     "op": "if",
     "t": "8 words or fewer?",
     "ref": "s-pr-sel",
     "yes": [
      {
       "op": "do",
       "t": "try every gap",
       "ref": "s-pr-sel",
       "code": "sel = list(gaps)"
      }
     ],
     "no": [
      {
       "op": "do",
       "t": "try the 4 most suspicious gaps + first and last",
       "ref": "s-pr-sel",
       "code": "sel = sorted(gaps, key=lambda g: -prop[g])[:top_gaps]"
      }
     ]
    },
    {
     "op": "do",
     "t": "candidates: all (item, gap) if ≤ 8 words, else first token above −7",
     "ref": "s-pr-sel"
    },
    {
     "op": "do",
     "t": "texts: the words with one item inserted",
     "ref": "h-run",
     "code": "texts = [insert_at(words, x, [g]) for x, g in cands]",
     "sub": "f-insert"
    },
    {
     "op": "if",
     "t": "true original given (training only)?",
     "ref": "s-probe",
     "yes": [
      {
       "op": "do",
       "t": "add it to the texts",
       "ref": "s-probe",
       "code": "texts.append(orig)"
      }
     ],
     "no": []
    },
    {
     "op": "do",
     "t": "`try`: score all the texts",
     "ref": "s-pr-try",
     "code": "sc = self.score_texts(enc, texts)",
     "sub": "f-score"
    },
    {
     "op": "if",
     "t": "did scoring raise an error (for example out of memory)?",
     "ref": "s-pr-try",
     "yes": [
      {
       "op": "io",
       "t": "print: probe failed for this clip",
       "ref": "s-pr-try"
      },
      {
       "op": "do",
       "t": "free GPU memory",
       "ref": "s-dev",
       "sub": "f-gpu"
      },
      {
       "op": "do",
       "t": "mark the row failed; return the record",
       "ref": "s-pr-try",
       "code": "rec[\"failed\"] = True"
      }
     ],
     "no": [
      {
       "op": "if",
       "t": "true original given?",
       "ref": "s-probe",
       "yes": [
        {
         "op": "do",
         "t": "store its score `S_true`",
         "ref": "s-probe",
         "code": "rec[\"S_true\"] = round(sc[-1], 3)"
        }
       ],
       "no": []
      },
      {
       "op": "do",
       "t": "store every candidate with its score (`cand`)",
       "ref": "s-probe"
      },
      {
       "op": "if",
       "t": "any candidates?",
       "ref": "s-pr-cand2",
       "yes": [
        {
         "op": "do",
         "t": "the best candidate (bx, bg)",
         "ref": "s-pr-cand2",
         "code": "bx, bg = cands[bi]"
        },
        {
         "op": "do",
         "t": "variants: 2 or 3 copies at bg, or bg + one other gap",
         "ref": "s-pr-cand2",
         "code": "extra = [[bg, bg], [bg, bg, bg]] + [[bg, g] for g in sel if g != bg]"
        },
        {
         "op": "do",
         "t": "score them: `cand2`",
         "ref": "s-pr-cand2",
         "sub": "f-score"
        }
       ],
       "no": []
      }
     ]
    },
    {
     "op": "end",
     "t": "back to probe: return the record"
    }
   ]
  },
  "f-panel": {
   "title": "panel_texts(train_refs, items)",
   "ref": "s-panel",
   "loc": "Training · Cell 18 = Inference · Cell 11 · panel_texts()",
   "steps": [
    {
     "op": "start",
     "t": "panel_texts(train_refs, items)"
    },
    {
     "op": "loop",
     "t": "for each training transcript",
     "ref": "s-panel",
     "code": "for t in train_refs:",
     "body": [
      {
       "op": "do",
       "t": "strip punctuation from its tokens",
       "ref": "h-norm",
       "sub": "f-norm"
      },
      {
       "op": "if",
       "t": "1 to 8 tokens, each a word of a listed item?",
       "ref": "s-panel",
       "yes": [
        {
         "op": "do",
         "t": "add it to the panel",
         "ref": "s-panel",
         "code": "seen.add(\" \".join(toks))"
        }
       ],
       "no": []
      }
     ]
    },
    {
     "op": "loop",
     "t": "for each listed item",
     "ref": "s-panel",
     "code": "for d in items:",
     "body": [
      {
       "op": "loop",
       "t": "for k = 1 to 6",
       "ref": "s-panel",
       "code": "for k in range(1, 7):",
       "body": [
        {
         "op": "do",
         "t": "add the item repeated k times",
         "ref": "s-panel",
         "code": "seen.add(\" \".join([d] * k))"
        }
       ]
      }
     ]
    },
    {
     "op": "do",
     "t": "sort the set: 184 texts with this data",
     "ref": "s-panel",
     "code": "return sorted(seen)"
    },
    {
     "op": "end",
     "t": "return the panel"
    }
   ]
  },
  "f-lm": {
   "title": "load_member(m)",
   "ref": "l-lm",
   "loc": "Training · Cell 19 · load_member()",
   "steps": [
    {
     "op": "start",
     "t": "load_member(m)"
    },
    {
     "op": "io",
     "t": "processor (feature extractor + tokenizer) from the Hub",
     "ref": "l-lm",
     "code": "proc = WhisperProcessor.from_pretrained(m[\"processor\"])"
    },
    {
     "op": "if",
     "t": "does the fp16 base load with SDPA attention?",
     "ref": "l-fp16",
     "yes": [
      {
       "op": "io",
       "t": "base model from the Hub: fp16, SDPA attention",
       "ref": "l-fp16"
      }
     ],
     "no": [
      {
       "op": "io",
       "t": "load it again without the SDPA option",
       "ref": "l-fp16"
      }
     ]
    },
    {
     "op": "loop",
     "t": "for each base parameter",
     "ref": "l-fp16",
     "code": "for p in model.parameters():",
     "body": [
      {
       "op": "do",
       "t": "freeze it",
       "ref": "l-fp16",
       "code": "p.requires_grad = False"
      }
     ]
    },
    {
     "op": "do",
     "t": "LoRA r 32, α 64, dropout 0.05 on decoder projections",
     "ref": "l-lora"
    },
    {
     "op": "do",
     "t": "wrap the model with the new adapters",
     "ref": "l-lora",
     "code": "model = get_peft_model(model, cfg)"
    },
    {
     "op": "loop",
     "t": "for each trainable (LoRA) parameter",
     "ref": "l-fp32",
     "body": [
      {
       "op": "do",
       "t": "cast it to fp32",
       "ref": "l-fp32",
       "code": "p.data = p.data.float()"
      }
     ]
    },
    {
     "op": "do",
     "t": "move the model to the GPU",
     "ref": "l-fp32",
     "code": "model.to(DEV)"
    },
    {
     "op": "do",
     "t": "wrap it in a `Scorer`",
     "ref": "s-init",
     "code": "sc = Scorer(model, proc)",
     "sub": "f-scinit"
    },
    {
     "op": "do",
     "t": "keep a CPU copy of the initial adapter (`sc.init`)",
     "ref": "l-fp32"
    },
    {
     "op": "io",
     "t": "print all parameters and trainable (LoRA) parameters",
     "ref": "l-count"
    },
    {
     "op": "end",
     "t": "return the scorer"
    }
   ]
  },
  "f-fit": {
   "title": "fit(sc, rows, m, seed)",
   "ref": "l-fit",
   "loc": "Training · Cell 19 · fit()",
   "steps": [
    {
     "op": "start",
     "t": "fit(sc, rows, m, seed)"
    },
    {
     "op": "loop",
     "t": "for each trainable parameter",
     "ref": "l-reset",
     "body": [
      {
       "op": "do",
       "t": "reset it to the initial adapter `sc.init`",
       "ref": "l-reset",
       "code": "p.copy_(sc.init[n].to(p.device, p.dtype))"
      }
     ]
    },
    {
     "op": "do",
     "t": "updates = ceil(rows / bs) × epochs // accum; 10% warm-up",
     "ref": "l-sched",
     "code": "steps = max(1, math.ceil(len(rows) / bs) * epochs // accum)\nwarm = max(1, int(0.1 * steps))"
    },
    {
     "op": "do",
     "t": "AdamW: lr 3e-4, betas (0.9, 0.98), no weight decay",
     "ref": "l-adamw"
    },
    {
     "op": "do",
     "t": "LambdaLR: linear warm-up, then linear decay to 0",
     "ref": "l-sched"
    },
    {
     "op": "do",
     "t": "GradScaler for fp16 gradients",
     "ref": "l-accum",
     "code": "scaler = torch.amp.GradScaler(\"cuda\", enabled=DEV.startswith(\"cuda\"))"
    },
    {
     "op": "loop",
     "t": "for each of the 5 epochs",
     "ref": "l-fit",
     "code": "for ep in range(epochs):",
     "body": [
      {
       "op": "do",
       "t": "training mode; shuffle the rows with seed × 100 + epoch",
       "ref": "l-reset",
       "code": "model.train()\nrandom.Random(seed * 100 + ep).shuffle(order)"
      },
      {
       "op": "loop",
       "t": "for each batch of `bs` rows",
       "ref": "l-fit",
       "code": "for bi, s in enumerate(range(0, len(order), bs)):",
       "body": [
        {
         "op": "do",
         "t": "ids: prefix + transcript ids + EOT",
         "ref": "l-labels"
        },
        {
         "op": "do",
         "t": "inp padded with EOT; lab −100 except text and EOT",
         "ref": "l-labels",
         "code": "lab = torch.full((len(seqs), L), -100, dtype=torch.long)"
        },
        {
         "op": "do",
         "t": "cached encoder outputs of the batch (`enc_batch`)",
         "ref": "l-loss",
         "code": "return torch.stack([self.enc[i] for i in ids]).to(DEV)"
        },
        {
         "op": "do",
         "t": "decoder logits on inp[:, :-1]",
         "ref": "l-loss",
         "sub": "f-logits"
        },
        {
         "op": "do",
         "t": "cross-entropy, ignoring −100",
         "ref": "l-loss"
        },
        {
         "op": "do",
         "t": "backward on the scaled loss / accum",
         "ref": "l-accum",
         "code": "scaler.scale(loss / accum).backward()"
        },
        {
         "op": "if",
         "t": "last batch of an accumulation group?",
         "ref": "l-accum",
         "yes": [
          {
           "op": "do",
           "t": "unscale; clip the gradient norm at 1.0",
           "ref": "l-accum",
           "code": "scaler.unscale_(opt)\ntorch.nn.utils.clip_grad_norm_(params, 1.0)"
          },
          {
           "op": "do",
           "t": "optimizer step; update the scaler; zero the grads",
           "ref": "l-accum",
           "code": "scaler.step(opt)\nscaler.update()"
          },
          {
           "op": "do",
           "t": "next learning rate",
           "ref": "l-sched",
           "code": "sched.step()"
          }
         ],
         "no": [],
         "nl": "no: keep adding gradients"
        }
       ]
      },
      {
       "op": "io",
       "t": "print the epoch, mean loss and minutes",
       "ref": "l-fit"
      }
     ]
    },
    {
     "op": "do",
     "t": "free GPU memory; eval mode",
     "ref": "s-dev",
     "sub": "f-gpu"
    },
    {
     "op": "end",
     "t": "the adapter is trained"
    }
   ]
  },
  "f-i17": {
   "title": "Cell 17: text-only resources",
   "ref": "i-c17",
   "loc": "Inference · Cell 17",
   "steps": [
    {
     "op": "start",
     "t": "Cell 17 starts"
    },
    {
     "op": "do",
     "t": "`train_refs`: all 900 training transcripts",
     "ref": "i-c17",
     "code": "train_refs = [r[\"ref\"] for r in train_rows]"
    },
    {
     "op": "do",
     "t": "text-only restorer from all 900",
     "ref": "h-tr",
     "code": "restorer = TextRestorer(train_refs, ITEMS)",
     "sub": "f-tr"
    },
    {
     "op": "do",
     "t": "the filler panel: 184 texts",
     "ref": "s-panel",
     "code": "PANEL = panel_texts(train_refs, ITEMS)",
     "sub": "f-panel"
    },
    {
     "op": "loop",
     "t": "for each training transcript",
     "ref": "h-pp-prior",
     "code": "for t in train_refs:",
     "body": [
      {
       "op": "do",
       "t": "strip punctuation from its tokens",
       "ref": "h-norm",
       "sub": "f-norm"
      },
      {
       "op": "do",
       "t": "is it one listed item repeated?",
       "ref": "h-run",
       "sub": "f-run"
      },
      {
       "op": "if",
       "t": "an item run?",
       "ref": "h-pp-prior",
       "yes": [
        {
         "op": "do",
         "t": "count it in the prior",
         "ref": "h-pp-prior",
         "code": "prior[\" \".join(toks)] += 1"
        }
       ],
       "no": []
      }
     ]
    },
    {
     "op": "do",
     "t": "count empty rows and rows with damaged words",
     "ref": "h-broken",
     "sub": "f-broken"
    },
    {
     "op": "io",
     "t": "print: 184 panel texts, filler हम्म, 10 empty, 7 damaged",
     "ref": "i-c17-out"
    },
    {
     "op": "end",
     "t": "text-only resources ready"
    }
   ]
  },
  "f-i20": {
   "title": "Cell 20: rows known from the rule",
   "ref": "i-c20",
   "loc": "Inference · Cell 20",
   "steps": [
    {
     "op": "start",
     "t": "Cell 20 starts"
    },
    {
     "op": "do",
     "t": "find the rows whose original follows from the rule",
     "ref": "h-known",
     "code": "KNOWN = known_originals(test_rows, train_refs, ITEMS)",
     "sub": "f-known"
    },
    {
     "op": "loop",
     "t": "for each known row",
     "ref": "i-c20-assert",
     "code": "for i, (t, how_known) in KNOWN.items():",
     "body": [
      {
       "op": "do",
       "t": "delete each listed item from the original",
       "ref": "h-host",
       "sub": "f-host"
      },
      {
       "op": "if",
       "t": "does some item give back the clean text?",
       "ref": "i-c20-assert",
       "yes": [
        {
         "op": "do",
         "t": "the row is consistent",
         "ref": "i-c20-assert"
        }
       ],
       "no": [
        {
         "op": "do",
         "t": "stop with an AssertionError",
         "ref": "i-c20-assert"
        }
       ]
      }
     ]
    },
    {
     "op": "io",
     "t": "print: 10 known rows (8 from training, 2 from a pair)",
     "ref": "i-c20"
    },
    {
     "op": "end",
     "t": "`KNOWN` ready"
    }
   ]
  },
  "f-i23": {
   "title": "Cell 23: the three adapters from the Hub",
   "ref": "i-c23",
   "loc": "Inference · Cell 23",
   "steps": [
    {
     "op": "start",
     "t": "Cell 23 starts"
    },
    {
     "op": "if",
     "t": "can the Kaggle secret `HF_TOKEN` be read?",
     "ref": "i-c23-token",
     "yes": [
      {
       "op": "do",
       "t": "use it (needed only while the repo is private)",
       "ref": "i-c23-token"
      }
     ],
     "no": [
      {
       "op": "do",
       "t": "go on without a token",
       "ref": "i-c23-token",
       "code": "pass"
      }
     ],
     "yl": "secret attached",
     "nl": "not attached"
    },
    {
     "op": "io",
     "t": "download `first-three-models/`: adapters of the first run (3 sessions)",
     "ref": "i-c23-snap"
    },
    {
     "op": "io",
     "t": "read `members.json`: name, base model, processor",
     "ref": "i-c23-members",
     "code": "MEMBERS = [m[\"name\"] for m in MEMBER_INFO]"
    },
    {
     "op": "loop",
     "t": "for each of the three adapters",
     "ref": "i-c23-members",
     "code": "for m in MEMBER_INFO:",
     "body": [
      {
       "op": "io",
       "t": "print its base model and adapter size (130 / 78 / 130 MB)",
       "ref": "i-c23-members"
      }
     ]
    },
    {
     "op": "end",
     "t": "three adapters on disk"
    }
   ]
  },
  "f-i26": {
   "title": "Cell 26: score with each model",
   "ref": "i-c26",
   "loc": "Inference · Cell 26",
   "steps": [
    {
     "op": "start",
     "t": "Cell 26 starts"
    },
    {
     "op": "do",
     "t": "the 100 test ids; empty `RECS` and `PANELS`",
     "ref": "i-c26",
     "code": "RECS, PANELS = {}, {}"
    },
    {
     "op": "loop",
     "t": "for each adapter in `members.json` (3)",
     "ref": "i-c26",
     "code": "for m in MEMBER_INFO:",
     "body": [
      {
       "op": "io",
       "t": "processor from the Hub",
       "ref": "i-c26-peft",
       "code": "proc = WhisperProcessor.from_pretrained(m[\"processor\"])"
      },
      {
       "op": "if",
       "t": "does the fp16 base load with SDPA attention?",
       "ref": "i-c26-peft",
       "yes": [
        {
         "op": "io",
         "t": "public base model from the Hub: fp16, SDPA",
         "ref": "i-c26-peft"
        }
       ],
       "no": [
        {
         "op": "io",
         "t": "load it again without the SDPA option",
         "ref": "i-c26-peft"
        }
       ]
      },
      {
       "op": "do",
       "t": "attach the downloaded adapter (`PeftModel`)",
       "ref": "i-c26-peft"
      },
      {
       "op": "loop",
       "t": "for each parameter",
       "ref": "i-c26-fp32",
       "code": "for n_, p in model.named_parameters():",
       "body": [
        {
         "op": "if",
         "t": "is it a LoRA weight (`lora_` in its name)?",
         "ref": "i-c26-fp32",
         "yes": [
          {
           "op": "do",
           "t": "cast it to fp32, as in training",
           "ref": "i-c26-fp32",
           "code": "p.data = p.data.float()"
          }
         ],
         "no": []
        }
       ]
      },
      {
       "op": "do",
       "t": "GPU, eval mode",
       "ref": "i-c26-peft",
       "code": "model.to(DEV).eval()"
      },
      {
       "op": "do",
       "t": "wrap it in a `Scorer`",
       "ref": "s-init",
       "code": "sc = Scorer(model, proc)",
       "sub": "f-scinit"
      },
      {
       "op": "do",
       "t": "cache the encoder output of the 100 test clips",
       "ref": "i-c26-run",
       "code": "sc.cache_encoder(test_ids, AUDIO_PATH, log_every=10 ** 9)",
       "sub": "f-cache"
      },
      {
       "op": "loop",
       "t": "for each test row",
       "ref": "i-c26-run",
       "body": [
        {
         "op": "do",
         "t": "`probe`: score its candidates",
         "ref": "s-probe",
         "sub": "f-probe"
        }
       ]
      },
      {
       "op": "loop",
       "t": "for each test row whose clean text is empty (10)",
       "ref": "i-c26-run",
       "body": [
        {
         "op": "do",
         "t": "`panel`: score the 184 panel texts",
         "ref": "s-panel",
         "sub": "f-score"
        }
       ]
      },
      {
       "op": "io",
       "t": "print candidates scored, failed rows, minutes",
       "ref": "i-c26-run"
      },
      {
       "op": "do",
       "t": "delete the model; free the GPU",
       "ref": "s-dev",
       "code": "del sc, model\nfree_gpu()",
       "sub": "f-gpu"
      }
     ]
    },
    {
     "op": "end",
     "t": "`RECS` and `PANELS` for the three models"
    }
   ]
  },
  "f-i29": {
   "title": "Cell 29: decide, check, submit",
   "ref": "i-c29",
   "loc": "Inference · Cell 29",
   "steps": [
    {
     "op": "start",
     "t": "Cell 29 starts"
    },
    {
     "op": "do",
     "t": "`COMMON` = the most common filler; the item words",
     "ref": "i-d-spell",
     "code": "COMMON = restorer.empty_guess"
    },
    {
     "op": "do",
     "t": "answer 1: the models' own spelling",
     "ref": "i-dec",
     "code": "own, how = decide_all(False)",
     "sub": "f-dec"
    },
    {
     "op": "io",
     "t": "print how each row was answered",
     "ref": "i-dec"
    },
    {
     "op": "do",
     "t": "answer 2: a lone filler written as `COMMON`",
     "ref": "i-d-spell",
     "code": "alt, how_alt = decide_all(True)",
     "sub": "f-dec"
    },
    {
     "op": "do",
     "t": "write `submission_models_spelling.csv`",
     "ref": "i-write",
     "code": "write(\"submission_models_spelling.csv\", own)",
     "sub": "f-write"
    },
    {
     "op": "do",
     "t": "write `submission_common_spelling.csv`",
     "ref": "i-write",
     "sub": "f-write"
    },
    {
     "op": "io",
     "t": "print `COMMON` and the number of rows that differ",
     "ref": "i-dec"
    },
    {
     "op": "do",
     "t": "label-free check of this test set's filler style",
     "ref": "i-check",
     "sub": "f-check"
    },
    {
     "op": "if",
     "t": "is `SPELL_COMMON` true (tail below 0.05)?",
     "ref": "i-pick",
     "yes": [
      {
       "op": "do",
       "t": "take answer 2 (common spelling)",
       "ref": "i-pick",
       "code": "pred = alt if SPELL_COMMON else own"
      }
     ],
     "no": [
      {
       "op": "do",
       "t": "take answer 1 (the models' spelling)",
       "ref": "i-pick"
      }
     ],
     "yl": "yes (this run, tail 0.0013)"
    },
    {
     "op": "io",
     "t": "print: 73 of 100 rows changed",
     "ref": "i-c29-out"
    },
    {
     "op": "do",
     "t": "write `submission.csv`",
     "ref": "i-write",
     "code": "write(\"submission.csv\", pred)",
     "sub": "f-write"
    },
    {
     "op": "io",
     "t": "print the first 8 rows: clean text and prediction",
     "ref": "i-c29-out"
    },
    {
     "op": "io",
     "t": "print the total run time (30.2 min)",
     "ref": "i-c29-out"
    },
    {
     "op": "end",
     "t": "`submission.csv` is ready"
    }
   ]
  },
  "f-dec": {
   "title": "decide_all(spell_common)",
   "ref": "i-dec",
   "loc": "Inference · Cell 29 · decide_all()",
   "steps": [
    {
     "op": "start",
     "t": "decide_all(spell_common)"
    },
    {
     "op": "loop",
     "t": "for each of the 100 test rows",
     "ref": "i-dec",
     "code": "for r in test_rows:",
     "body": [
      {
       "op": "if",
       "t": "is the clean text empty?",
       "ref": "i-d-empty",
       "yes": [
        {
         "op": "do",
         "t": "empty row: filler panel",
         "ref": "i-d-empty",
         "sub": "f-dec-empty"
        }
       ],
       "no": [
        {
         "op": "do",
         "t": "row with text: decision rule",
         "ref": "i-d-text",
         "sub": "f-dec-text"
        }
       ]
      }
     ]
    },
    {
     "op": "if",
     "t": "any known rows?",
     "ref": "i-d-known",
     "yes": [
      {
       "op": "do",
       "t": "row WER of the models' answer on each known row",
       "ref": "h-wer",
       "code": "w = [row_wer(t, pred[i]) for i, (t, _) in KNOWN.items()]",
       "sub": "f-wer"
      },
      {
       "op": "do",
       "t": "count the known rows the models had exactly right (answer 1: 4)",
       "ref": "i-d-known"
      },
      {
       "op": "loop",
       "t": "for each known row",
       "ref": "i-d-known",
       "code": "for i, (t, _) in KNOWN.items():",
       "body": [
        {
         "op": "do",
         "t": "count it if it differs (answer 1: 6); take the known original",
         "ref": "i-d-known",
         "code": "pred[i] = t"
        }
       ]
      }
     ],
     "no": []
    },
    {
     "op": "end",
     "t": "return (predictions, counts of how)"
    }
   ]
  },
  "f-dec-empty": {
   "title": "decide_all: a row with an empty clean text",
   "ref": "i-d-empty",
   "loc": "Inference · Cell 29 · decide_all(), empty rows",
   "steps": [
    {
     "op": "start",
     "t": "empty clean text"
    },
    {
     "op": "do",
     "t": "panel scores of the models that scored this row",
     "ref": "i-d-empty",
     "code": "scs = [PANELS[n][i] for n in MEMBERS if i in PANELS[n]]"
    },
    {
     "op": "if",
     "t": "any panel scores?",
     "ref": "i-d-empty",
     "yes": [
      {
       "op": "do",
       "t": "panel pick: mean score + prior",
       "ref": "h-pp",
       "sub": "f-pp"
      }
     ],
     "no": [
      {
       "op": "do",
       "t": "the most common filler",
       "ref": "i-d-empty"
      }
     ]
    },
    {
     "op": "if",
     "t": "spell_common?",
     "ref": "i-d-spell",
     "yes": [
      {
       "op": "do",
       "t": "same number of words, each written as `COMMON`",
       "ref": "i-d-spell",
       "code": "pred[i] = \" \".join([COMMON] * len(pred[i].split()))"
      }
     ],
     "no": []
    },
    {
     "op": "do",
     "t": "next row",
     "ref": "i-d-empty",
     "code": "continue"
    },
    {
     "op": "end",
     "t": "next row"
    }
   ]
  },
  "f-dec-text": {
   "title": "decide_all: a row with text",
   "ref": "i-d-text",
   "loc": "Inference · Cell 29 · decide_all(), rows with text",
   "steps": [
    {
     "op": "start",
     "t": "clean text with words"
    },
    {
     "op": "do",
     "t": "records of the models that scored candidates",
     "ref": "i-d-text"
    },
    {
     "op": "if",
     "t": "spell_common, ≤ 2 words, no filler word, scores exist?",
     "ref": "i-d-spell",
     "yes": [
      {
       "op": "do",
       "t": "keep only `COMMON` candidates (if any); no extra copies",
       "ref": "i-d-spell"
      }
     ],
     "no": []
    },
    {
     "op": "if",
     "t": "no model record left?",
     "ref": "i-d-text",
     "yes": [
      {
       "op": "do",
       "t": "text-only repair",
       "ref": "h-tr-restore",
       "code": "pred[i] = restorer.restore_info(clean)[0]",
       "sub": "f-restore"
      }
     ],
     "no": [
      {
       "op": "if",
       "t": "exactly one model?",
       "ref": "i-d-text",
       "yes": [
        {
         "op": "do",
         "t": "`probe_decide`",
         "ref": "h-pd",
         "code": "pred[i] = probe_decide(qs[0])",
         "sub": "f-pd"
        }
       ],
       "no": [
        {
         "op": "do",
         "t": "`ensemble_decide`: gains added over models",
         "ref": "h-ed",
         "code": "pred[i] = ensemble_decide(qs)",
         "sub": "f-ed"
        }
       ]
      }
     ],
     "nl": "no (answer 1: all 90 rows)"
    },
    {
     "op": "end",
     "t": "next row"
    }
   ]
  },
  "f-write": {
   "title": "write(name, pred)",
   "ref": "i-write",
   "loc": "Inference · Cell 29 · write()",
   "steps": [
    {
     "op": "start",
     "t": "write(name, pred)"
    },
    {
     "op": "if",
     "t": "100 rows, unique ids, none empty, spaces tidy?",
     "ref": "i-write",
     "yes": [],
     "no": [
      {
       "op": "do",
       "t": "stop with an AssertionError",
       "ref": "i-write"
      }
     ]
    },
    {
     "op": "io",
     "t": "write `id,transcript` and the rows in test order (UTF-8)",
     "ref": "i-write",
     "code": "w.writerow([\"id\", \"transcript\"])"
    },
    {
     "op": "do",
     "t": "read the file back with `read_csv`",
     "ref": "i-write",
     "code": "back = read_csv(path)",
     "sub": "f-norm"
    },
    {
     "op": "if",
     "t": "same ids in the same order, every transcript non-empty?",
     "ref": "i-write",
     "yes": [
      {
       "op": "io",
       "t": "print: written, 100 rows",
       "ref": "i-write"
      }
     ],
     "no": [
      {
       "op": "do",
       "t": "stop with an AssertionError",
       "ref": "i-write"
      }
     ]
    },
    {
     "op": "end",
     "t": "file written and checked"
    }
   ]
  },
  "f-added": {
   "title": "added_words(base, text)",
   "ref": "i-added",
   "loc": "Inference · Cell 29 · added_words()",
   "steps": [
    {
     "op": "start",
     "t": "added_words(base, text)"
    },
    {
     "op": "do",
     "t": "count the words of base",
     "ref": "i-added",
     "code": "left, extra = Counter(base.split()), []"
    },
    {
     "op": "loop",
     "t": "for each word w of text",
     "ref": "i-added",
     "code": "for w in text.split():",
     "body": [
      {
       "op": "if",
       "t": "is a copy of w still left in base?",
       "ref": "i-added",
       "yes": [
        {
         "op": "do",
         "t": "use it up",
         "ref": "i-added",
         "code": "left[w] -= 1"
        }
       ],
       "no": [
        {
         "op": "do",
         "t": "w was inserted",
         "ref": "i-added",
         "code": "extra.append(w)"
        }
       ]
      }
     ]
    },
    {
     "op": "end",
     "t": "return the inserted words"
    }
   ]
  },
  "f-check": {
   "title": "Label-free check of the filler style",
   "ref": "i-check",
   "loc": "Inference · Cell 29 · check",
   "steps": [
    {
     "op": "start",
     "t": "check starts"
    },
    {
     "op": "do",
     "t": "reference: five-fold runs, 52 of 808 rows",
     "ref": "i-check",
     "code": "REF_COMMON, REF_ROWS = 52, 808"
    },
    {
     "op": "loop",
     "t": "for each test row",
     "ref": "i-check",
     "code": "for r in test_rows:",
     "body": [
      {
       "op": "do",
       "t": "records of the models that scored candidates",
       "ref": "i-check"
      },
      {
       "op": "if",
       "t": "empty, known, or no scores?",
       "ref": "i-check",
       "yes": [
        {
         "op": "do",
         "t": "skip the row",
         "ref": "i-check",
         "code": "continue"
        }
       ],
       "no": [
        {
         "op": "do",
         "t": "the words that answer 1 inserted",
         "ref": "i-added",
         "code": "extra = added_words(qs[0].get(\"base\", r[\"clean\"]), own[i])",
         "sub": "f-added"
        },
        {
         "op": "do",
         "t": "count the row as checked",
         "ref": "i-check",
         "code": "checked += 1"
        },
        {
         "op": "if",
         "t": "words inserted, and all of them `COMMON`?",
         "ref": "i-check",
         "yes": [
          {
           "op": "do",
           "t": "count one `COMMON` insertion",
           "ref": "i-check"
          }
         ],
         "no": []
        }
       ]
      }
     ]
    },
    {
     "op": "do",
     "t": "upper 95% bound: 6.4% + 1.645 × standard error = 7.9%",
     "ref": "i-chk-num",
     "code": "p_ref = REF_COMMON / REF_ROWS\np_hi = p_ref + 1.645 * math.sqrt(p_ref * (1 - p_ref) / REF_ROWS)"
    },
    {
     "op": "do",
     "t": "binomial tail: P(at least 15 of 80) at 7.9%",
     "ref": "i-chk-num"
    },
    {
     "op": "do",
     "t": "`SPELL_COMMON` = tail below 0.05",
     "ref": "i-chk-num",
     "code": "SPELL_COMMON = tail < 0.05"
    },
    {
     "op": "io",
     "t": "print: 80 checked, 15 with `COMMON` (18.8%), tail 0.0013",
     "ref": "i-chk-num"
    },
    {
     "op": "end",
     "t": "`SPELL_COMMON` is True in this run"
    }
   ]
  }
 }
};
