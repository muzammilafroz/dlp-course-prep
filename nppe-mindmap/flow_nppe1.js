window.FLOW_DATA = window.FLOW_DATA || {};
window.FLOW_DATA.nppe1 = {
 "main": "nb",
 "flows": {
  "nb": {
   "title": "NPPE-1 notebook · cell order",
   "ref": "root",
   "loc": "Cells 0–23 · one T4, 7.92 h",
   "steps": [
    {
     "op": "start",
     "t": "Notebook starts (one T4)"
    },
    {
     "op": "do",
     "t": "Cell 2: one GPU, install `peft`, seed, versions",
     "ref": "s03-setup",
     "sub": "setup"
    },
    {
     "op": "do",
     "t": "Cell 4: load train, test, sample; explore",
     "ref": "s04-data",
     "sub": "data"
    },
    {
     "op": "loop",
     "t": "Cell 5: for each tokenizer, on 2,000 sampled texts",
     "ref": "s05-tokens",
     "body": [
      {
       "op": "io",
       "t": "Load the tokenizer",
       "ref": "s05-tokens",
       "code": "tok = AutoTokenizer.from_pretrained(ckpt)"
      },
      {
       "op": "do",
       "t": "Tokens per text: median, 95/99%, share over 510 / 1,022",
       "ref": "r-token-table"
      }
     ]
    },
    {
     "op": "io",
     "t": "Cell 5: print the token-length table",
     "ref": "r-token-table"
    },
    {
     "op": "io",
     "t": "Cell 11: write `train.py` to disk (%%writefile)",
     "ref": "s10-trainpy"
    },
    {
     "op": "do",
     "t": "Cell 13: build the 12 model configs",
     "ref": "s11-stage1",
     "sub": "configs"
    },
    {
     "op": "do",
     "t": "Cell 13: print the stage-1 table, `show(TEACHERS)`",
     "ref": "st-run-configs",
     "code": "show(TEACHERS)",
     "sub": "show"
    },
    {
     "op": "do",
     "t": "Stage 1: train 6 teachers, `run_all(TEACHERS)`",
     "ref": "f-run-all",
     "code": "run_all(TEACHERS)",
     "sub": "run_all"
    },
    {
     "op": "do",
     "t": "Cell 16: out-of-fold results and error analysis",
     "ref": "s13-results",
     "sub": "results"
    },
    {
     "op": "do",
     "t": "Cell 19: stable softmax of the out-of-fold log-probs",
     "ref": "st-stable-softmax",
     "code": "soft = np.zeros((len(ids), K), np.float32)\nsoft[have] /= soft[have].sum(1, keepdims=True)"
    },
    {
     "op": "io",
     "t": "Cell 19: save `teacher_probs.npy`; print mean true-label prob",
     "ref": "s15-soft-targets",
     "code": "np.save(SOFT, soft)"
    },
    {
     "op": "do",
     "t": "Cell 19: print the stage-2 table, `show(STUDENTS)`",
     "ref": "st-run-configs",
     "code": "show(STUDENTS)",
     "sub": "show"
    },
    {
     "op": "do",
     "t": "Stage 2: train 6 students, `run_all(STUDENTS)`",
     "ref": "f-run-all",
     "code": "run_all(STUDENTS)",
     "sub": "run_all"
    },
    {
     "op": "do",
     "t": "Cell 20: completeness check and ensemble",
     "ref": "s16-ensemble",
     "sub": "ensemble"
    },
    {
     "op": "do",
     "t": "Cell 22: write and check `submission.csv`",
     "ref": "s17-submission",
     "sub": "submission"
    },
    {
     "op": "end",
     "t": "Notebook ends: submission.csv, 7.92 h on one T4"
    }
   ]
  },
  "setup": {
   "title": "Cell 2 · setup",
   "ref": "s03-setup",
   "loc": "Cell 2 lines 1–22",
   "steps": [
    {
     "op": "start",
     "t": "Cell 2"
    },
    {
     "op": "do",
     "t": "Show only GPU 0 to everything that follows",
     "ref": "c-one-gpu",
     "code": "os.environ[\"CUDA_VISIBLE_DEVICES\"] = \"0\""
    },
    {
     "op": "if",
     "t": "`import peft` works?",
     "ref": "st-peft-torchao",
     "yes": [],
     "no": [
      {
       "op": "do",
       "t": "pip install `peft`",
       "ref": "st-peft-torchao"
      }
     ],
     "nl": "ImportError"
    },
    {
     "op": "do",
     "t": "Uninstall the old `torchao` that breaks PEFT",
     "ref": "st-peft-torchao"
    },
    {
     "op": "do",
     "t": "Import numpy, pandas, torch, transformers, peft",
     "ref": "s03-setup"
    },
    {
     "op": "do",
     "t": "SEED = 42, SMOKE = False, WORK folder, start clock",
     "ref": "cf-seed-smoke",
     "code": "SEED = 42\nT_START = time.time()"
    },
    {
     "op": "io",
     "t": "Print Python and library versions",
     "ref": "r-versions"
    },
    {
     "op": "if",
     "t": "Exactly one GPU visible?",
     "ref": "c-one-gpu",
     "yes": [
      {
       "op": "io",
       "t": "Print GPU name and memory (Tesla T4, 14.6 GB)",
       "ref": "r-versions"
      }
     ],
     "no": [
      {
       "op": "end",
       "t": "Stop: AssertionError: exactly one GPU must be visible"
      }
     ]
    },
    {
     "op": "end",
     "t": "Setup done"
    }
   ]
  },
  "data": {
   "title": "Cell 4 · load data and explore",
   "ref": "s04-data",
   "loc": "Cell 4 lines 1–44",
   "steps": [
    {
     "op": "start",
     "t": "Cell 4"
    },
    {
     "op": "do",
     "t": "Locate each file with `find(name)`",
     "ref": "f-find",
     "sub": "find"
    },
    {
     "op": "io",
     "t": "Read train.csv, test.csv, sample_submission.csv",
     "ref": "s04-data",
     "code": "train = pd.read_csv(find(\"train.csv\"))\ntest = pd.read_csv(find(\"test.csv\"))"
    },
    {
     "op": "if",
     "t": "`SMOKE` dry run?",
     "ref": "cf-seed-smoke",
     "yes": [
      {
       "op": "do",
       "t": "Keep the first 300 test and sample rows",
       "ref": "cf-seed-smoke",
       "code": "test, sample = test.head(300), sample.head(300)"
      }
     ],
     "no": []
    },
    {
     "op": "io",
     "t": "Print shapes, missing, empty and duplicate texts and ids",
     "ref": "c-data-quality"
    },
    {
     "op": "do",
     "t": "`classes` = sorted label values, `K` = 11",
     "ref": "r-classes-length",
     "code": "K = len(classes)"
    },
    {
     "op": "io",
     "t": "Print and plot: 907–910 per label, words per document",
     "ref": "r-classes-length"
    },
    {
     "op": "end",
     "t": "Data loaded"
    }
   ]
  },
  "find": {
   "title": "find(name)",
   "ref": "f-find",
   "loc": "Cell 4 lines 1–2",
   "steps": [
    {
     "op": "start",
     "t": "def find(name)"
    },
    {
     "op": "do",
     "t": "Recursive glob under /kaggle/input, sorted",
     "ref": "f-find"
    },
    {
     "op": "end",
     "t": "return the first match"
    }
   ]
  },
  "configs": {
   "title": "Cell 13 · configs for 12 models",
   "ref": "s11-stage1",
   "loc": "Cell 13 lines 1–48",
   "steps": [
    {
     "op": "start",
     "t": "Cell 13"
    },
    {
     "op": "do",
     "t": "`COMMON`: LoRA, AdamW, schedule, loss, batches, windows",
     "ref": "cf-common",
     "code": "peft=\"lora\", r=16, alpha=32, dropout=0.1,"
    },
    {
     "op": "do",
     "t": "`ENCODERS`: 6 checkpoints, max_len, pooling, epoch cap",
     "ref": "cf-encoders"
    },
    {
     "op": "do",
     "t": "`SOFT` = path of the teacher probabilities",
     "ref": "cf-soft-labels",
     "code": "SOFT = WORK + \"/teacher_probs.npy\""
    },
    {
     "op": "loop",
     "t": "for each teacher (encoder, fold): gte 0, gte 1, granite 2 …",
     "ref": "d-fold-plan",
     "body": [
      {
       "op": "do",
       "t": "`make_config(\"teacher\", e, f, 40 or 25)`",
       "ref": "f-make-config",
       "sub": "make_config"
      }
     ]
    },
    {
     "op": "loop",
     "t": "for each student (encoder, fold): gte 3, granite 1 …",
     "ref": "d-fold-plan",
     "body": [
      {
       "op": "do",
       "t": "`make_config(\"student\", e, f, 60 or 25)`",
       "ref": "f-make-config",
       "sub": "make_config"
      }
     ]
    },
    {
     "op": "if",
     "t": "`SMOKE` dry run?",
     "ref": "cf-seed-smoke",
     "yes": [
      {
       "op": "do",
       "t": "Keep 3 teachers and 2 students",
       "ref": "cf-seed-smoke"
      }
     ],
     "no": []
    },
    {
     "op": "io",
     "t": "Save every config to run_configs.json",
     "ref": "st-run-configs",
     "code": "with open(WORK + \"/run_configs.json\", \"w\") as f:"
    },
    {
     "op": "do",
     "t": "Define `show()`, the SHOW keywords and `STATUS`",
     "ref": "st-run-configs",
     "code": "STATUS = {}"
    },
    {
     "op": "do",
     "t": "Define `run_all()`",
     "ref": "f-run-all"
    },
    {
     "op": "end",
     "t": "12 configs ready"
    }
   ]
  },
  "make_config": {
   "title": "make_config(role, encoder, fold, minutes)",
   "ref": "f-make-config",
   "loc": "Cell 13 lines 20–29",
   "steps": [
    {
     "op": "start",
     "t": "def make_config(role, encoder, fold, minutes)"
    },
    {
     "op": "do",
     "t": "cfg = COMMON + ENCODERS[encoder] + run name, fold, minutes",
     "ref": "f-make-config"
    },
    {
     "op": "if",
     "t": "`role == \"teacher\"`?",
     "ref": "d-fold-plan",
     "yes": [
      {
       "op": "do",
       "t": "3 folds, no test predictions, 1 evaluation",
       "ref": "d-oof-3fold",
       "code": "cfg.update(n_folds=3, predict_test=False, n_evals=1)"
      }
     ],
     "no": [
      {
       "op": "do",
       "t": "5 folds, predict test, soft labels with weight 0.5",
       "ref": "cf-soft-labels"
      }
     ],
     "yl": "teacher",
     "nl": "student"
    },
    {
     "op": "if",
     "t": "`SMOKE` dry run?",
     "ref": "cf-seed-smoke",
     "yes": [
      {
       "op": "do",
       "t": "1-minute budget, 10% of training, 30% of held-out",
       "ref": "cf-seed-smoke"
      }
     ],
     "no": []
    },
    {
     "op": "end",
     "t": "return cfg"
    }
   ]
  },
  "show": {
   "title": "show(configs)",
   "ref": "st-run-configs",
   "loc": "Cell 13 lines 42–44",
   "steps": [
    {
     "op": "start",
     "t": "def show(configs)"
    },
    {
     "op": "io",
     "t": "Print run, model, max_len, pooling, folds, minutes, evals",
     "ref": "st-run-configs"
    },
    {
     "op": "end",
     "t": "table printed"
    }
   ]
  },
  "run_all": {
   "title": "run_all(configs) · one process per model",
   "ref": "f-run-all",
   "loc": "Cell 13 lines 51–75",
   "steps": [
    {
     "op": "start",
     "t": "def run_all(configs)"
    },
    {
     "op": "do",
     "t": "Make logs folder; env: GPU 0, unbuffered output",
     "ref": "f-run-all",
     "code": "os.makedirs(WORK + \"/logs\", exist_ok=True)"
    },
    {
     "op": "loop",
     "t": "for each config (one model, one fold)",
     "ref": "f-run-all",
     "body": [
      {
       "op": "loop",
       "t": "for attempt in (1, 2)",
       "ref": "c-watchdog-retry",
       "body": [
        {
         "op": "do",
         "t": "Start `python train.py` with the JSON config: `main()`",
         "ref": "f-run-all",
         "sub": "main"
        },
        {
         "op": "do",
         "t": "Start watchdog: kill after train_min + 40 min",
         "ref": "c-watchdog-retry",
         "code": "guard = threading.Timer((cfg[\"train_min\"] + 40) * 60, p.kill)"
        },
        {
         "op": "loop",
         "t": "for each output line of the process",
         "ref": "f-run-all",
         "body": [
          {
           "op": "io",
           "t": "Write the line to logs/{run}.log",
           "ref": "f-run-all",
           "code": "f.write(line)"
          },
          {
           "op": "if",
           "t": "Line has a SHOW keyword (EVAL, DONE, Error …)?",
           "ref": "f-run-all",
           "yes": [
            {
             "op": "io",
             "t": "Echo it in the notebook output",
             "ref": "f-run-all"
            }
           ],
           "no": []
          }
         ]
        },
        {
         "op": "do",
         "t": "Wait for the exit code; cancel the watchdog",
         "ref": "c-watchdog-retry",
         "code": "code = p.wait()\nguard.cancel()"
        },
        {
         "op": "if",
         "t": "Exit 0, or ran over 8 min, or attempt 2?",
         "ref": "c-watchdog-retry",
         "yes": [
          {
           "op": "do",
           "t": "Stop retrying (break)",
           "ref": "c-watchdog-retry",
           "code": "break"
          }
         ],
         "no": [
          {
           "op": "io",
           "t": "Print: failed early, trying once more",
           "ref": "c-watchdog-retry"
          }
         ]
        }
       ]
      },
      {
       "op": "io",
       "t": "Record exit code and minutes in `STATUS`; print",
       "ref": "f-run-all",
       "code": "STATUS[cfg[\"exp\"]] = dict(exit_code=code, minutes=round(minutes, 1))"
      }
     ]
    },
    {
     "op": "end",
     "t": "all models of this stage done"
    }
   ]
  },
  "main": {
   "title": "train.py · main()",
   "ref": "f-main",
   "loc": "Cell 11 · train.py L211–614",
   "steps": [
    {
     "op": "start",
     "t": "def main(): one model, one fold"
    },
    {
     "op": "do",
     "t": "cfg = copy of DEFAULTS",
     "ref": "tp-defaults",
     "code": "cfg = dict(DEFAULTS)"
    },
    {
     "op": "if",
     "t": "JSON config given on the command line?",
     "ref": "m-config-seed",
     "yes": [
      {
       "op": "do",
       "t": "Override the defaults with it",
       "ref": "m-config-seed",
       "code": "cfg.update(json.loads(sys.argv[1]))"
      }
     ],
     "no": []
    },
    {
     "op": "do",
     "t": "If unset: `alpha` = 2 × r, `head_lr` = lr",
     "ref": "cf-alpha-dropout",
     "code": "cfg[\"alpha\"] = 2 * cfg[\"r\"]\ncfg[\"head_lr\"] = cfg[\"lr\"]"
    },
    {
     "op": "do",
     "t": "Make the output folder out/{exp}/",
     "ref": "cf-exp-remote",
     "code": "out_dir = os.path.join(out_root, cfg[\"exp\"])"
    },
    {
     "op": "do",
     "t": "`log()` the full config",
     "ref": "f-log",
     "code": "log(\"config\", json.dumps(cfg))",
     "sub": "log"
    },
    {
     "op": "do",
     "t": "Seed Python, NumPy, torch; allow TF32",
     "ref": "cf-seed",
     "code": "torch.backends.cuda.matmul.allow_tf32 = True"
    },
    {
     "op": "if",
     "t": "CUDA available?",
     "ref": "m-config-seed",
     "yes": [
      {
       "op": "do",
       "t": "device = cuda; `log()` the GPU name",
       "ref": "f-log",
       "sub": "log"
      }
     ],
     "no": [
      {
       "op": "do",
       "t": "device = cpu",
       "ref": "m-config-seed"
      }
     ]
    },
    {
     "op": "do",
     "t": "rng = random.Random(seed)",
     "ref": "cf-seed",
     "code": "rng = random.Random(cfg[\"seed\"])"
    },
    {
     "op": "do",
     "t": "1 · Data, labels, folds",
     "ref": "m-step1-data",
     "sub": "main_data"
    },
    {
     "op": "do",
     "t": "2 · Tokenise once",
     "ref": "m-step2-tok",
     "sub": "main_tok"
    },
    {
     "op": "do",
     "t": "3 · Model + LoRA, optimiser, loss",
     "ref": "m-step3-model",
     "sub": "main_model"
    },
    {
     "op": "do",
     "t": "4 · Training loop until progress reaches 1",
     "ref": "m-step4-loop",
     "sub": "loop"
    },
    {
     "op": "if",
     "t": "No evaluation at progress 1 yet?",
     "ref": "cf-n-evals",
     "yes": [
      {
       "op": "do",
       "t": "`evaluate(1.0)`",
       "ref": "f-evaluate",
       "code": "evaluate(1.0)",
       "sub": "evaluate"
      }
     ],
     "no": []
    },
    {
     "op": "do",
     "t": "5 · Restore the best weights, save outputs",
     "ref": "m-step5-outputs",
     "sub": "main_out"
    },
    {
     "op": "end",
     "t": "process exits (exit code 0)"
    }
   ]
  },
  "log": {
   "title": "log(*a)",
   "ref": "f-log",
   "loc": "Cell 11 · train.py L63–64",
   "steps": [
    {
     "op": "start",
     "t": "def log(*a)"
    },
    {
     "op": "io",
     "t": "Print elapsed seconds + message, flush now",
     "ref": "f-log",
     "code": "print(f\"[{time.time() - T0:6.0f}s]\", *a, flush=True)"
    },
    {
     "op": "end",
     "t": "return"
    }
   ]
  },
  "main_data": {
   "title": "main() · 1 · data, labels, folds",
   "ref": "m-step1-data",
   "loc": "Cell 11 · train.py L238–276",
   "steps": [
    {
     "op": "start",
     "t": "Step 1"
    },
    {
     "op": "do",
     "t": "Locate train.csv and test.csv with `find_file()`",
     "ref": "f-find-file",
     "sub": "find_file"
    },
    {
     "op": "io",
     "t": "Read train.csv sorted by id, and test.csv",
     "ref": "m-step1-data"
    },
    {
     "op": "if",
     "t": "`test_limit` set (smoke test)?",
     "ref": "cf-predict-paths",
     "yes": [
      {
       "op": "do",
       "t": "Keep the first N test rows",
       "ref": "cf-predict-paths",
       "code": "test = test.head(cfg[\"test_limit\"])"
      }
     ],
     "no": []
    },
    {
     "op": "do",
     "t": "classes, lab2id, K = 11, labels y_all",
     "ref": "m-step1-data",
     "code": "K = len(classes)"
    },
    {
     "op": "if",
     "t": "`soft_labels` given (student)?",
     "ref": "cf-soft-labels",
     "yes": [
      {
       "op": "io",
       "t": "Load teacher probabilities (10,000 × 11)",
       "ref": "cf-soft-labels",
       "code": "soft_all = np.load(cfg[\"soft_labels\"]).astype(np.float32)"
      },
      {
       "op": "if",
       "t": "Shape is (documents, K)?",
       "ref": "cf-soft-labels",
       "yes": [],
       "no": [
        {
         "op": "end",
         "t": "Stop: AssertionError"
        }
       ]
      },
      {
       "op": "do",
       "t": "Normalise each row to sum 1",
       "ref": "cf-soft-labels"
      }
     ],
     "no": [
      {
       "op": "do",
       "t": "soft_all = None (teacher)",
       "ref": "cf-soft-labels",
       "code": "soft_all = None"
      }
     ],
     "yl": "student",
     "nl": "teacher"
    },
    {
     "op": "do",
     "t": "StratifiedKFold with fixed random_state = 42",
     "ref": "d-oof-3fold"
    },
    {
     "op": "loop",
     "t": "for each fold f of the split",
     "ref": "cf-folds",
     "body": [
      {
       "op": "do",
       "t": "Mark its documents with f",
       "ref": "cf-folds",
       "code": "fold_of[va] = f"
      }
     ]
    },
    {
     "op": "do",
     "t": "va_idx = this fold; tr_idx = the rest (minus exclude_fold)",
     "ref": "cf-exclude-fullfit",
     "code": "va_idx = np.where(fold_of == cfg[\"fold\"])[0]"
    },
    {
     "op": "if",
     "t": "`full_fit`?",
     "ref": "cf-exclude-fullfit",
     "yes": [
      {
       "op": "do",
       "t": "Train on all documents",
       "ref": "cf-exclude-fullfit",
       "code": "tr_idx = np.arange(len(train))"
      }
     ],
     "no": []
    },
    {
     "op": "do",
     "t": "`stratified_take(tr_idx, subsample)`",
     "ref": "f-stratified-take",
     "code": "tr_idx = stratified_take(tr_idx, cfg[\"subsample\"], 42)",
     "sub": "stratified_take"
    },
    {
     "op": "do",
     "t": "`stratified_take(va_idx, val_subsample)`",
     "ref": "f-stratified-take",
     "code": "va_idx = stratified_take(va_idx, cfg[\"val_subsample\"], 43)",
     "sub": "stratified_take"
    },
    {
     "op": "do",
     "t": "`log()` the train, held-out and test document counts",
     "ref": "f-log",
     "sub": "log"
    },
    {
     "op": "end",
     "t": "folds ready"
    }
   ]
  },
  "find_file": {
   "title": "find_file(name, data_dir)",
   "ref": "f-find-file",
   "loc": "Cell 11 · train.py L68–75",
   "steps": [
    {
     "op": "start",
     "t": "def find_file(name, data_dir=None)"
    },
    {
     "op": "if",
     "t": "`data_dir` given?",
     "ref": "f-find-file",
     "yes": [
      {
       "op": "do",
       "t": "roots = [data_dir]",
       "ref": "f-find-file"
      }
     ],
     "no": [
      {
       "op": "do",
       "t": "roots = /kaggle/input and three fallback folders",
       "ref": "f-find-file"
      }
     ]
    },
    {
     "op": "loop",
     "t": "for each root",
     "ref": "f-find-file",
     "body": [
      {
       "op": "if",
       "t": "Root exists as a folder?",
       "ref": "f-find-file",
       "yes": [
        {
         "op": "do",
         "t": "Recursive glob for the name, sorted",
         "ref": "f-find-file",
         "code": "hits = sorted(glob.glob(os.path.join(r, \"**\", name), recursive=True))"
        },
        {
         "op": "if",
         "t": "Any hit?",
         "ref": "f-find-file",
         "yes": [
          {
           "op": "end",
           "t": "return the first hit"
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
     "t": "raise FileNotFoundError"
    }
   ]
  },
  "stratified_take": {
   "title": "stratified_take(idx, frac, seed)",
   "ref": "f-stratified-take",
   "loc": "Cell 11 · train.py L261–270",
   "steps": [
    {
     "op": "start",
     "t": "def stratified_take(idx, frac, seed)"
    },
    {
     "op": "if",
     "t": "frac ≥ 1 (final runs)?",
     "ref": "f-stratified-take",
     "yes": [
      {
       "op": "end",
       "t": "return idx unchanged"
      }
     ],
     "no": []
    },
    {
     "op": "loop",
     "t": "for each class c",
     "ref": "f-stratified-take",
     "body": [
      {
       "op": "do",
       "t": "Shuffle the class's indices (fixed seed)",
       "ref": "f-stratified-take",
       "code": "r.shuffle(ci)"
      },
      {
       "op": "do",
       "t": "Keep ceil(frac × count), at least 1",
       "ref": "f-stratified-take"
      }
     ]
    },
    {
     "op": "end",
     "t": "return the kept indices, sorted"
    }
   ]
  },
  "main_tok": {
   "title": "main() · 2 · tokenise once",
   "ref": "m-step2-tok",
   "loc": "Cell 11 · train.py L278–302",
   "steps": [
    {
     "op": "start",
     "t": "Step 2"
    },
    {
     "op": "io",
     "t": "Load the tokenizer of the checkpoint",
     "ref": "cf-model",
     "code": "tok = AutoTokenizer.from_pretrained(cfg[\"model\"], **trc)"
    },
    {
     "op": "do",
     "t": "`tokenize_docs(train)`, cached per model",
     "ref": "f-tokenize-docs",
     "sub": "tokenize_docs"
    },
    {
     "op": "if",
     "t": "`predict_test` (students)?",
     "ref": "cf-predict-paths",
     "yes": [
      {
       "op": "do",
       "t": "`tokenize_docs(test)`, cached per model",
       "ref": "f-tokenize-docs",
       "sub": "tokenize_docs"
      }
     ],
     "no": [
      {
       "op": "do",
       "t": "te_docs = [] (teachers)",
       "ref": "cf-predict-paths"
      }
     ]
    },
    {
     "op": "do",
     "t": "Token length per document; `log()` percentiles",
     "ref": "m-step2-tok",
     "code": "doc_len = np.array([sum(len(s) for s in d) for d in tr_docs_all])"
    },
    {
     "op": "do",
     "t": "Window length L = max_len − 2",
     "ref": "cf-max-len",
     "code": "L = cfg[\"max_len\"] - 2"
    },
    {
     "op": "do",
     "t": "Special ids: [CLS], [SEP], [PAD], [MASK]",
     "ref": "f-collate"
    },
    {
     "op": "do",
     "t": "np_rng = RandomState(seed) for masking",
     "ref": "cf-seed",
     "code": "np_rng = np.random.RandomState(cfg[\"seed\"])"
    },
    {
     "op": "do",
     "t": "Define `collate()`",
     "ref": "f-collate",
     "sub": "collate"
    },
    {
     "op": "end",
     "t": "documents are token ids"
    }
   ]
  },
  "tokenize_docs": {
   "title": "tokenize_docs(texts, tok, cache_path)",
   "ref": "f-tokenize-docs",
   "loc": "Cell 11 · train.py L86–112",
   "steps": [
    {
     "op": "start",
     "t": "def tokenize_docs(texts, tok, cache_path)"
    },
    {
     "op": "if",
     "t": "Cache file exists?",
     "ref": "f-tokenize-docs",
     "yes": [
      {
       "op": "io",
       "t": "Load the pickle",
       "ref": "f-tokenize-docs",
       "code": "cached = pickle.load(f)"
      },
      {
       "op": "if",
       "t": "Same number of documents?",
       "ref": "f-tokenize-docs",
       "yes": [
        {
         "op": "end",
         "t": "return the cached tokens"
        }
       ],
       "no": []
      }
     ],
     "no": []
    },
    {
     "op": "loop",
     "t": "for each document",
     "ref": "f-tokenize-docs",
     "body": [
      {
       "op": "do",
       "t": "`split_sentences(text)`",
       "ref": "f-split-sentences",
       "sub": "split_sentences"
      }
     ]
    },
    {
     "op": "do",
     "t": "Flatten all sentences into one list",
     "ref": "f-tokenize-docs",
     "code": "flat = [s for d in docs_sents for s in d]"
    },
    {
     "op": "loop",
     "t": "for each chunk of 20,000 sentences",
     "ref": "f-tokenize-docs",
     "body": [
      {
       "op": "do",
       "t": "Tokenise: no special tokens, no truncation",
       "ref": "f-tokenize-docs"
      }
     ]
    },
    {
     "op": "loop",
     "t": "for each document",
     "ref": "f-tokenize-docs",
     "body": [
      {
       "op": "do",
       "t": "Regroup its sentences as int32 arrays; drop empty",
       "ref": "f-tokenize-docs"
      }
     ]
    },
    {
     "op": "if",
     "t": "`cache_path` given?",
     "ref": "f-tokenize-docs",
     "yes": [
      {
       "op": "io",
       "t": "Write a temp file, then rename it (atomic)",
       "ref": "f-tokenize-docs",
       "code": "os.replace(tmp, cache_path)"
      }
     ],
     "no": []
    },
    {
     "op": "end",
     "t": "return per-document sentence arrays"
    }
   ]
  },
  "split_sentences": {
   "title": "split_sentences(text)",
   "ref": "f-split-sentences",
   "loc": "Cell 11 · train.py L78–83",
   "steps": [
    {
     "op": "start",
     "t": "def split_sentences(text)"
    },
    {
     "op": "do",
     "t": "Split after . ! ? ; and at line breaks",
     "ref": "f-split-sentences",
     "code": "SENT_RE = re.compile(r\"(?<=[.!?;])\\s+|\\n+\")"
    },
    {
     "op": "do",
     "t": "Drop empty parts",
     "ref": "f-split-sentences",
     "code": "parts = [p for p in SENT_RE.split(str(text)) if p and p.strip()]"
    },
    {
     "op": "if",
     "t": "Nothing left?",
     "ref": "f-split-sentences",
     "yes": [
      {
       "op": "end",
       "t": "return [\".\"]"
      }
     ],
     "no": []
    },
    {
     "op": "end",
     "t": "return the sentences"
    }
   ]
  },
  "collate": {
   "title": "collate(id_list)",
   "ref": "f-collate",
   "loc": "Cell 11 · train.py L293–302",
   "steps": [
    {
     "op": "start",
     "t": "def collate(id_list)"
    },
    {
     "op": "do",
     "t": "m = longest window + 2",
     "ref": "f-collate",
     "code": "m = max(len(x) for x in id_list) + 2"
    },
    {
     "op": "do",
     "t": "ids = all [PAD]; attention mask = all 0",
     "ref": "f-collate"
    },
    {
     "op": "loop",
     "t": "for each window x",
     "ref": "f-collate",
     "body": [
      {
       "op": "do",
       "t": "[CLS] at 0, then x, then [SEP]",
       "ref": "f-collate",
       "code": "ids[i, 0] = cls_id\nids[i, 1 + len(x)] = sep_id"
      },
      {
       "op": "do",
       "t": "Mask = 1 on the real tokens",
       "ref": "f-collate",
       "code": "att[i, :len(x) + 2] = 1"
      }
     ]
    },
    {
     "op": "end",
     "t": "return ids, att on the GPU"
    }
   ]
  },
  "main_model": {
   "title": "main() · 3 · model + LoRA",
   "ref": "m-step3-model",
   "loc": "Cell 11 · train.py L304–369",
   "steps": [
    {
     "op": "start",
     "t": "Step 3"
    },
    {
     "op": "io",
     "t": "Load the config with num_labels = 11",
     "ref": "cf-model",
     "code": "config = AutoConfig.from_pretrained(cfg[\"model\"], num_labels=K, **trc)"
    },
    {
     "op": "if",
     "t": "Has `classifier_pooling` (ModernBERT)?",
     "ref": "cf-pooling",
     "yes": [
      {
       "op": "do",
       "t": "Set pooling (cls for gte and granite)",
       "ref": "cf-pooling",
       "code": "config.classifier_pooling = cfg[\"pooling\"]"
      }
     ],
     "no": []
    },
    {
     "op": "if",
     "t": "Has `reference_compile`?",
     "ref": "cf-pooling",
     "yes": [
      {
       "op": "do",
       "t": "Switch the compile path off",
       "ref": "cf-pooling",
       "code": "config.reference_compile = False"
      }
     ],
     "no": []
    },
    {
     "op": "if",
     "t": "`peft == \"qlora\"`?",
     "ref": "cf-peft",
     "yes": [
      {
       "op": "do",
       "t": "4-bit NF4 loading, head kept in float",
       "ref": "cf-peft"
      }
     ],
     "no": []
    },
    {
     "op": "io",
     "t": "Load encoder + new random 11-class head",
     "ref": "cf-model"
    },
    {
     "op": "if",
     "t": "Not QLoRA?",
     "ref": "cf-fp16",
     "yes": [
      {
       "op": "do",
       "t": "`model.float()`: fp32 master weights",
       "ref": "cf-fp16",
       "code": "model = model.float()"
      }
     ],
     "no": []
    },
    {
     "op": "do",
     "t": "Find head names and all encoder linear layers",
     "ref": "m-head-linears",
     "code": "HEAD = (\"classifier\", \"head\", \"pooler\", \"score\")"
    },
    {
     "op": "if",
     "t": "`peft` is lora, dora or qlora?",
     "ref": "cf-peft",
     "yes": [
      {
       "op": "do",
       "t": "Make PEFT ignore the old `torchao`",
       "ref": "m-lora-config"
      },
      {
       "op": "if",
       "t": "`peft == \"qlora\"`?",
       "ref": "cf-peft",
       "yes": [
        {
         "op": "do",
         "t": "prepare_model_for_kbit_training",
         "ref": "cf-peft",
         "code": "model = prepare_model_for_kbit_training(model)"
        }
       ],
       "no": []
      },
      {
       "op": "do",
       "t": "LoraConfig: SEQ_CLS, r 16, α 32, dropout 0.1",
       "ref": "m-lora-config",
       "code": "modules_to_save=head_names, use_dora=(cfg[\"peft\"] == \"dora\"))"
      },
      {
       "op": "do",
       "t": "Wrap the model with LoRA",
       "ref": "m-lora-config",
       "code": "model = get_peft_model(model, lcfg)"
      }
     ],
     "no": [
      {
       "op": "if",
       "t": "`peft == \"head\"`?",
       "ref": "cf-peft",
       "yes": [
        {
         "op": "do",
         "t": "Freeze every parameter outside the head",
         "ref": "cf-peft"
        }
       ],
       "no": []
      }
     ]
    },
    {
     "op": "if",
     "t": "Not QLoRA?",
     "ref": "cf-peft",
     "yes": [
      {
       "op": "do",
       "t": "Move the model to the GPU",
       "ref": "cf-peft",
       "code": "model.to(device)"
      }
     ],
     "no": []
    },
    {
     "op": "do",
     "t": "Count trainable parameters; `log()` them",
     "ref": "r-trainable"
    },
    {
     "op": "do",
     "t": "AdamW with body and head groups; GradScaler",
     "ref": "m-optim-loss",
     "code": "opt = torch.optim.AdamW(groups, weight_decay=cfg[\"wd\"])"
    },
    {
     "op": "if",
     "t": "`class_weight`?",
     "ref": "cf-class-weight",
     "yes": [
      {
       "op": "do",
       "t": "Per-class weights sqrt(N / (K·n_c)), mean 1",
       "ref": "cf-class-weight"
      }
     ],
     "no": []
    },
    {
     "op": "do",
     "t": "Loss: CrossEntropy, label smoothing 0.05",
     "ref": "cf-smoothing"
    },
    {
     "op": "do",
     "t": "Define `predict()`",
     "ref": "f-predict",
     "sub": "predict"
    },
    {
     "op": "end",
     "t": "model ready"
    }
   ]
  },
  "predict": {
   "title": "predict(docs) · average window probs",
   "ref": "f-predict",
   "loc": "Cell 11 · train.py L372–399",
   "steps": [
    {
     "op": "start",
     "t": "def predict(docs, …) under torch.no_grad()"
    },
    {
     "op": "loop",
     "t": "for each document",
     "ref": "f-predict",
     "body": [
      {
       "op": "if",
       "t": "`shuffle_seed` set (variant)?",
       "ref": "cf-infer-variants",
       "yes": [
        {
         "op": "do",
         "t": "Shuffle its sentences with a fixed seed",
         "ref": "cf-infer-variants"
        }
       ],
       "no": []
      },
      {
       "op": "do",
       "t": "`eval_windows()`: up to 4 evenly spaced windows",
       "ref": "f-eval-windows",
       "sub": "eval_windows"
      },
      {
       "op": "loop",
       "t": "for each window",
       "ref": "f-predict",
       "body": [
        {
         "op": "do",
         "t": "Keep the window and its document number",
         "ref": "f-predict",
         "code": "wins.append(w); owner.append(di)"
        }
       ]
      }
     ]
    },
    {
     "op": "do",
     "t": "Window lengths + 2 for [CLS] and [SEP]",
     "ref": "f-predict",
     "code": "lengths = np.array([len(w) + 2 for w in wins])"
    },
    {
     "op": "do",
     "t": "`model.eval()`: dropout off",
     "ref": "f-predict",
     "code": "model.eval()"
    },
    {
     "op": "do",
     "t": "`make_batches()`: longest first, 49,152 tokens",
     "ref": "cf-batches",
     "sub": "make_batches"
    },
    {
     "op": "loop",
     "t": "for each batch",
     "ref": "f-predict",
     "body": [
      {
       "op": "do",
       "t": "`collate()` the windows",
       "ref": "f-collate",
       "code": "ids, att = collate([wins[i] for i in b])",
       "sub": "collate"
      },
      {
       "op": "do",
       "t": "fp16 forward → logits",
       "ref": "cf-fp16",
       "code": "logits = model(input_ids=ids, attention_mask=att).logits"
      },
      {
       "op": "do",
       "t": "softmax → window probabilities",
       "ref": "f-predict",
       "code": "probs[b] = torch.softmax(logits.float(), -1).cpu().numpy()"
      }
     ]
    },
    {
     "op": "do",
     "t": "Average the window probabilities per document",
     "ref": "f-predict",
     "code": "out /= np.bincount(owner, minlength=len(docs))[:, None]"
    },
    {
     "op": "if",
     "t": "`geo` (variant)?",
     "ref": "cf-infer-variants",
     "yes": [
      {
       "op": "do",
       "t": "exp and renormalise: geometric mean",
       "ref": "cf-infer-variants"
      }
     ],
     "no": []
    },
    {
     "op": "do",
     "t": "`model.train()`: back to training mode",
     "ref": "f-predict",
     "code": "model.train()"
    },
    {
     "op": "end",
     "t": "return probabilities (documents × 11)"
    }
   ]
  },
  "eval_windows": {
   "title": "eval_windows(sents, L, max_windows, crop)",
   "ref": "f-eval-windows",
   "loc": "Cell 11 · train.py L164–179",
   "steps": [
    {
     "op": "start",
     "t": "def eval_windows(sents, L, max_windows, crop, extra=0)"
    },
    {
     "op": "do",
     "t": "Join the sentences: `doc_ids(sents)`",
     "ref": "f-doc-ids",
     "code": "ids = doc_ids(sents)",
     "sub": "doc_ids"
    },
    {
     "op": "if",
     "t": "n ≤ L (fits in one window)?",
     "ref": "f-eval-windows",
     "yes": [
      {
       "op": "end",
       "t": "return [whole text]"
      }
     ],
     "no": []
    },
    {
     "op": "if",
     "t": "`crop == \"head\"`?",
     "ref": "cf-crop",
     "yes": [
      {
       "op": "end",
       "t": "return [first L tokens]"
      }
     ],
     "no": []
    },
    {
     "op": "if",
     "t": "`crop == \"headtail\"`?",
     "ref": "cf-crop",
     "yes": [
      {
       "op": "end",
       "t": "return [first L/2 + last L/2]"
      }
     ],
     "no": []
    },
    {
     "op": "do",
     "t": "k = max(1, min(4, ceil(n / L)) + extra)",
     "ref": "cf-tta-windows",
     "code": "k = max(1, min(max_windows, math.ceil(n / L)) + extra)"
    },
    {
     "op": "if",
     "t": "k == 1?",
     "ref": "f-eval-windows",
     "yes": [
      {
       "op": "end",
       "t": "return [first L tokens]"
      }
     ],
     "no": []
    },
    {
     "op": "do",
     "t": "Evenly spaced starts from 0 to n − L",
     "ref": "f-eval-windows",
     "code": "starts = np.linspace(0, n - L, k).round().astype(int)"
    },
    {
     "op": "end",
     "t": "return k windows"
    }
   ]
  },
  "doc_ids": {
   "title": "doc_ids(sents, order)",
   "ref": "f-doc-ids",
   "loc": "Cell 11 · train.py L115–120",
   "steps": [
    {
     "op": "start",
     "t": "def doc_ids(sents, order=None)"
    },
    {
     "op": "if",
     "t": "No sentences?",
     "ref": "f-doc-ids",
     "yes": [
      {
       "op": "end",
       "t": "return one token of id 0"
      }
     ],
     "no": []
    },
    {
     "op": "if",
     "t": "`order` given (shuffled)?",
     "ref": "f-doc-ids",
     "yes": [
      {
       "op": "do",
       "t": "Join the sentences in that order",
       "ref": "f-doc-ids",
       "code": "return np.concatenate([sents[i] for i in order])"
      }
     ],
     "no": [
      {
       "op": "do",
       "t": "Join the sentences in the original order",
       "ref": "f-doc-ids",
       "code": "return np.concatenate(sents)"
      }
     ]
    },
    {
     "op": "end",
     "t": "return one token array"
    }
   ]
  },
  "make_batches": {
   "title": "make_batches(lengths, max_tokens, bs, shuffle)",
   "ref": "f-make-batches",
   "loc": "Cell 11 · train.py L182–207",
   "steps": [
    {
     "op": "start",
     "t": "def make_batches(lengths, max_tokens, bs_cap, shuffle, rng)"
    },
    {
     "op": "if",
     "t": "`shuffle` (training)?",
     "ref": "f-make-batches",
     "yes": [
      {
       "op": "do",
       "t": "Random permutation of the documents",
       "ref": "f-make-batches",
       "code": "rng.shuffle(perm)"
      },
      {
       "op": "loop",
       "t": "for each chunk of bs × 50 = 1,600 documents",
       "ref": "f-make-batches",
       "body": [
        {
         "op": "do",
         "t": "Sort the chunk by length",
         "ref": "f-make-batches"
        }
       ],
       "code": "chunk = bs_cap * 50"
      }
     ],
     "no": [
      {
       "op": "do",
       "t": "Sort all by length, longest first",
       "ref": "f-make-batches",
       "code": "idx = idx[np.argsort(-lengths, kind=\"stable\")]"
      }
     ],
     "yl": "training",
     "nl": "inference"
    },
    {
     "op": "loop",
     "t": "for each document, in that order",
     "ref": "f-make-batches",
     "body": [
      {
       "op": "do",
       "t": "m = longest length if this one joins",
       "ref": "f-make-batches",
       "code": "m = max(cur_max, l)"
      },
      {
       "op": "if",
       "t": "(n + 1) × m > max_tokens, or n ≥ bs?",
       "ref": "cf-batches",
       "yes": [
        {
         "op": "do",
         "t": "Close the batch; start a new one",
         "ref": "f-make-batches",
         "code": "batches.append(cur)"
        }
       ],
       "no": []
      },
      {
       "op": "do",
       "t": "Add the document to the current batch",
       "ref": "f-make-batches",
       "code": "cur.append(int(i))"
      }
     ]
    },
    {
     "op": "if",
     "t": "Last batch not empty?",
     "ref": "f-make-batches",
     "yes": [
      {
       "op": "do",
       "t": "Close it",
       "ref": "f-make-batches",
       "code": "batches.append(cur)"
      }
     ],
     "no": []
    },
    {
     "op": "if",
     "t": "`shuffle`?",
     "ref": "f-make-batches",
     "yes": [
      {
       "op": "do",
       "t": "Shuffle the order of the batches",
       "ref": "f-make-batches",
       "code": "rng.shuffle(batches)"
      }
     ],
     "no": []
    },
    {
     "op": "end",
     "t": "return the batches"
    }
   ]
  },
  "loop": {
   "title": "main() · 4 · training loop",
   "ref": "m-step4-loop",
   "loc": "Cell 11 · train.py L401–541",
   "steps": [
    {
     "op": "start",
     "t": "Step 4"
    },
    {
     "op": "do",
     "t": "Training and held-out documents and labels",
     "ref": "m-step4-loop",
     "code": "tr_docs = [tr_docs_all[i] for i in tr_idx]"
    },
    {
     "op": "if",
     "t": "Soft labels loaded (student)?",
     "ref": "cf-soft-labels",
     "yes": [
      {
       "op": "do",
       "t": "soft_tr = teacher probs of the training rows",
       "ref": "cf-soft-labels"
      }
     ],
     "no": [
      {
       "op": "do",
       "t": "soft_tr = None",
       "ref": "cf-soft-labels"
      }
     ]
    },
    {
     "op": "do",
     "t": "Window lengths: min(doc length, L) + 2",
     "ref": "cf-train-windows",
     "code": "tr_lengths = np.minimum(doc_len[tr_idx], kw * L) + 2 * kw"
    },
    {
     "op": "do",
     "t": "Budget in seconds and target documents",
     "ref": "cf-time-budget",
     "code": "budget_s = cfg[\"train_min\"] * 60.0\ntarget_docs = cfg[\"epochs\"] * len(tr_docs)"
    },
    {
     "op": "do",
     "t": "Counters: seen, step, train_time, next_eval, best",
     "ref": "m-progress",
     "code": "history, best = [], dict(f1=-1.0)"
    },
    {
     "op": "if",
     "t": "`ema` > 0?",
     "ref": "f-swap-ema",
     "yes": [
      {
       "op": "do",
       "t": "Keep an EMA copy of the trainable weights",
       "ref": "f-swap-ema"
      }
     ],
     "no": []
    },
    {
     "op": "loop",
     "t": "while not done (each pass is one epoch)",
     "ref": "m-progress",
     "body": [
      {
       "op": "do",
       "t": "`make_batches()`: shuffled, length-sorted chunks",
       "ref": "f-make-batches",
       "code": "for b in make_batches(tr_lengths, max_tokens, cfg[\"bs\"], True, rng):",
       "sub": "make_batches"
      },
      {
       "op": "loop",
       "t": "for each batch b",
       "ref": "cf-batches",
       "body": [
        {
         "op": "do",
         "t": "progress = max(seen / target, time / budget)",
         "ref": "m-progress",
         "code": "progress = max(seen / target_docs, train_time / budget_s)"
        },
        {
         "op": "if",
         "t": "progress ≥ 1?",
         "ref": "m-progress",
         "yes": [
          {
           "op": "do",
           "t": "done = True; break: training ends",
           "ref": "m-progress",
           "code": "done = True"
          }
         ],
         "no": []
        },
        {
         "op": "loop",
         "t": "for each parameter group",
         "ref": "f-lr-scale",
         "body": [
          {
           "op": "do",
           "t": "lr = base_lr × `lr_scale(progress)`",
           "ref": "f-lr-scale",
           "code": "g[\"lr\"] = g[\"base_lr\"] * lr_scale(progress)",
           "sub": "lr_scale"
          }
         ]
        },
        {
         "op": "do",
         "t": "One training step (inside try)",
         "ref": "m-forward",
         "sub": "step"
        },
        {
         "op": "if",
         "t": "CUDA out of memory?",
         "ref": "c-guards",
         "yes": [
          {
           "op": "do",
           "t": "Clear gradients and the cache",
           "ref": "c-guards",
           "code": "torch.cuda.empty_cache()"
          },
          {
           "op": "do",
           "t": "max_tokens × 0.75; break: batches are rebuilt",
           "ref": "c-guards",
           "code": "max_tokens = int(max_tokens * 0.75)"
          }
         ],
         "no": [
          {
           "op": "do",
           "t": "Add loss, documents, steps and step time",
           "ref": "m-progress",
           "code": "train_time += time.time() - t"
          },
          {
           "op": "if",
           "t": "step % 50 == 0?",
           "ref": "m-progress",
           "yes": [
            {
             "op": "do",
             "t": "`log()` loss, lr, docs/s, memory",
             "ref": "f-log",
             "sub": "log"
            }
           ],
           "no": []
          },
          {
           "op": "do",
           "t": "Recompute progress",
           "ref": "m-progress",
           "code": "progress = max(seen / target_docs, train_time / budget_s)"
          },
          {
           "op": "if",
           "t": "progress ≥ next_eval / n_evals?",
           "ref": "cf-n-evals",
           "yes": [
            {
             "op": "do",
             "t": "`evaluate(progress)`",
             "ref": "f-evaluate",
             "code": "evaluate(min(progress, 1.0))",
             "sub": "evaluate"
            },
            {
             "op": "do",
             "t": "next_eval += 1; reset the running loss",
             "ref": "cf-n-evals",
             "code": "next_eval += 1"
            }
           ],
           "no": []
          }
         ],
         "yl": "OOM",
         "nl": "no error"
        }
       ]
      }
     ]
    },
    {
     "op": "end",
     "t": "progress reached 1: training done"
    }
   ]
  },
  "step": {
   "title": "main() · one training step",
   "ref": "m-forward",
   "loc": "Cell 11 · train.py L483–520",
   "steps": [
    {
     "op": "start",
     "t": "try:"
    },
    {
     "op": "loop",
     "t": "for each document i in the batch",
     "ref": "m-forward",
     "body": [
      {
       "op": "do",
       "t": "`mixed(i)`: maybe mix two same-class documents",
       "ref": "f-mixed",
       "sub": "mixed"
      },
      {
       "op": "do",
       "t": "`train_views()`: one window (train_windows = 1)",
       "ref": "f-train-views",
       "sub": "train_views"
      }
     ]
    },
    {
     "op": "if",
     "t": "`mask_prob` > 0?",
     "ref": "cf-mask-snap",
     "yes": [
      {
       "op": "do",
       "t": "Replace a share of tokens with [MASK]",
       "ref": "cf-mask-snap"
      }
     ],
     "no": []
    },
    {
     "op": "do",
     "t": "`collate()`: [CLS] + window + [SEP], mask",
     "ref": "f-collate",
     "code": "ids, att = collate(flat)",
     "sub": "collate"
    },
    {
     "op": "do",
     "t": "fp16 forward → logits, cast to fp32",
     "ref": "cf-fp16",
     "code": "logits = model(input_ids=ids, attention_mask=att).logits\nlogits = logits.float()"
    },
    {
     "op": "if",
     "t": "More windows than documents?",
     "ref": "cf-train-windows",
     "yes": [
      {
       "op": "do",
       "t": "Average each document's window logits",
       "ref": "cf-train-windows"
      }
     ],
     "no": []
    },
    {
     "op": "if",
     "t": "Soft labels (student)?",
     "ref": "cf-soft-labels",
     "yes": [
      {
       "op": "do",
       "t": "target = (1 − a) · smoothed label + a · teacher",
       "ref": "m-loss",
       "code": "target = (1 - a) * hard + a * soft"
      },
      {
       "op": "do",
       "t": "loss = soft cross-entropy",
       "ref": "m-loss",
       "code": "loss = -(target * torch.log_softmax(logits, -1)).sum(1).mean()"
      }
     ],
     "no": [
      {
       "op": "do",
       "t": "loss = cross-entropy with smoothing 0.05",
       "ref": "m-loss",
       "code": "loss = loss_fn(logits, yb)"
      }
     ],
     "yl": "student",
     "nl": "teacher"
    },
    {
     "op": "if",
     "t": "Loss finite?",
     "ref": "c-guards",
     "yes": [],
     "no": [
      {
       "op": "end",
       "t": "raise FloatingPointError (non-finite loss)"
      }
     ]
    },
    {
     "op": "do",
     "t": "zero_grad, then backward on the scaled loss",
     "ref": "m-step-order",
     "code": "opt.zero_grad(set_to_none=True)\nscaler.scale(loss).backward()"
    },
    {
     "op": "do",
     "t": "Unscale, then clip the gradient norm to 1",
     "ref": "cf-wd-clip",
     "code": "scaler.unscale_(opt)"
    },
    {
     "op": "do",
     "t": "scaler.step (skips inf/NaN), scaler.update",
     "ref": "m-step-order",
     "code": "scaler.step(opt)\nscaler.update()"
    },
    {
     "op": "if",
     "t": "EMA on?",
     "ref": "f-swap-ema",
     "yes": [
      {
       "op": "do",
       "t": "Move the EMA copy towards the new weights",
       "ref": "f-swap-ema"
      }
     ],
     "no": []
    },
    {
     "op": "end",
     "t": "back to the batch loop"
    }
   ]
  },
  "mixed": {
   "title": "mixed(i)",
   "ref": "f-mixed",
   "loc": "Cell 11 · train.py L421–431",
   "steps": [
    {
     "op": "start",
     "t": "def mixed(i)"
    },
    {
     "op": "if",
     "t": "mix_prob > 0 and coin flip < mix_prob?",
     "ref": "f-mixed",
     "yes": [
      {
       "op": "do",
       "t": "Pick document j of the same class",
       "ref": "f-mixed",
       "code": "j = rng.choice(by_class[int(y_tr[i])])"
      },
      {
       "op": "do",
       "t": "Keep about half the sentences of i and of j",
       "ref": "f-mixed"
      },
      {
       "op": "if",
       "t": "Any sentence kept?",
       "ref": "f-mixed",
       "yes": [
        {
         "op": "end",
         "t": "return the shuffled mix"
        }
       ],
       "no": []
      }
     ],
     "no": [],
     "nl": "final run (mix_prob 0)"
    },
    {
     "op": "end",
     "t": "return document i unchanged"
    }
   ]
  },
  "train_views": {
   "title": "train_views(sents, L, …, k)",
   "ref": "f-train-views",
   "loc": "Cell 11 · train.py L142–161",
   "steps": [
    {
     "op": "start",
     "t": "def train_views(sents, L, rng, p_shuffle, crop, k)"
    },
    {
     "op": "if",
     "t": "k ≤ 1 (final run)?",
     "ref": "cf-train-windows",
     "yes": [
      {
       "op": "do",
       "t": "`train_crop()`: one random window",
       "ref": "f-train-crop",
       "sub": "train_crop"
      },
      {
       "op": "end",
       "t": "return [that window]"
      }
     ],
     "no": []
    },
    {
     "op": "if",
     "t": "Shuffle coin flip (p 0.5, > 1 sentence)?",
     "ref": "cf-shuffle-sent",
     "yes": [
      {
       "op": "do",
       "t": "Random sentence order",
       "ref": "cf-shuffle-sent",
       "code": "rng.shuffle(order)"
      }
     ],
     "no": []
    },
    {
     "op": "do",
     "t": "Join: `doc_ids(sents, order)`",
     "ref": "f-doc-ids",
     "code": "ids = doc_ids(sents, order)",
     "sub": "doc_ids"
    },
    {
     "op": "if",
     "t": "n ≤ L?",
     "ref": "f-train-views",
     "yes": [
      {
       "op": "end",
       "t": "return [whole document]"
      }
     ],
     "no": []
    },
    {
     "op": "if",
     "t": "k windows cover the document?",
     "ref": "f-train-views",
     "yes": [
      {
       "op": "do",
       "t": "Evenly spaced, overlapping starts",
       "ref": "f-train-views",
       "code": "starts = np.linspace(0, n - L, k).round().astype(int)"
      }
     ],
     "no": [
      {
       "op": "do",
       "t": "Random contiguous block of k windows",
       "ref": "f-train-views",
       "code": "starts = s0 + L * np.arange(k)"
      }
     ]
    },
    {
     "op": "end",
     "t": "return k windows"
    }
   ]
  },
  "train_crop": {
   "title": "train_crop(sents, L, rng, p_shuffle, crop)",
   "ref": "f-train-crop",
   "loc": "Cell 11 · train.py L123–139",
   "steps": [
    {
     "op": "start",
     "t": "def train_crop(sents, L, rng, p_shuffle, crop)"
    },
    {
     "op": "if",
     "t": "Shuffle coin flip (p 0.5, > 1 sentence)?",
     "ref": "cf-shuffle-sent",
     "yes": [
      {
       "op": "do",
       "t": "Random sentence order",
       "ref": "cf-shuffle-sent",
       "code": "rng.shuffle(order)"
      }
     ],
     "no": []
    },
    {
     "op": "do",
     "t": "Join: `doc_ids(sents, order)`",
     "ref": "f-doc-ids",
     "code": "ids = doc_ids(sents, order)",
     "sub": "doc_ids"
    },
    {
     "op": "if",
     "t": "n ≤ L (fits)?",
     "ref": "f-train-crop",
     "yes": [
      {
       "op": "end",
       "t": "return the whole document"
      }
     ],
     "no": []
    },
    {
     "op": "if",
     "t": "`crop == \"head\"`?",
     "ref": "cf-crop",
     "yes": [
      {
       "op": "end",
       "t": "return the first L tokens"
      }
     ],
     "no": []
    },
    {
     "op": "if",
     "t": "`crop == \"headtail\"`?",
     "ref": "cf-crop",
     "yes": [
      {
       "op": "end",
       "t": "return first L/2 + last L/2"
      }
     ],
     "no": []
    },
    {
     "op": "do",
     "t": "Random start s between 0 and n − L",
     "ref": "cf-crop",
     "code": "s = rng.randint(0, n - L)"
    },
    {
     "op": "end",
     "t": "return ids[s : s + L]"
    }
   ]
  },
  "lr_scale": {
   "title": "lr_scale(p) · warm-up + cosine",
   "ref": "f-lr-scale",
   "loc": "Cell 11 · train.py L444–447",
   "steps": [
    {
     "op": "start",
     "t": "def lr_scale(p)"
    },
    {
     "op": "if",
     "t": "p < warmup (0.06)?",
     "ref": "cf-warmup",
     "yes": [
      {
       "op": "end",
       "t": "return p / 0.06 (linear rise)"
      }
     ],
     "no": []
    },
    {
     "op": "do",
     "t": "Cosine from 1 down to 0 over the rest",
     "ref": "cf-warmup"
    },
    {
     "op": "end",
     "t": "return 0.5 (1 + cos(π · min(1, (p − 0.06) / 0.94)))"
    }
   ]
  },
  "evaluate": {
   "title": "evaluate(progress)",
   "ref": "f-evaluate",
   "loc": "Cell 11 · train.py L451–472",
   "steps": [
    {
     "op": "start",
     "t": "def evaluate(progress)"
    },
    {
     "op": "do",
     "t": "`swap_ema()`: EMA weights in (no-op when off)",
     "ref": "f-swap-ema",
     "sub": "swap_ema"
    },
    {
     "op": "do",
     "t": "`predict(va_docs)`: held-out probabilities",
     "ref": "f-predict",
     "code": "pv = predict(va_docs)",
     "sub": "predict"
    },
    {
     "op": "do",
     "t": "macro-F1 and accuracy on the held-out fold",
     "ref": "m-macro-f1",
     "code": "f1 = f1_score(y_va, pred, average=\"macro\")"
    },
    {
     "op": "io",
     "t": "Add to history; `log()` the EVAL line",
     "ref": "f-evaluate"
    },
    {
     "op": "if",
     "t": "F1 better than the best so far?",
     "ref": "f-evaluate",
     "yes": [
      {
       "op": "do",
       "t": "Keep F1, probabilities, trainable weights (CPU)",
       "ref": "f-evaluate"
      }
     ],
     "no": []
    },
    {
     "op": "if",
     "t": "`snapshots` and progress ≥ 0.49?",
     "ref": "cf-mask-snap",
     "yes": [
      {
       "op": "do",
       "t": "Keep this checkpoint's held-out log-probs",
       "ref": "cf-mask-snap"
      },
      {
       "op": "if",
       "t": "`predict_test`?",
       "ref": "cf-predict-paths",
       "yes": [
        {
         "op": "do",
         "t": "Also predict the test set",
         "ref": "f-predict",
         "sub": "predict"
        }
       ],
       "no": []
      }
     ],
     "no": []
    },
    {
     "op": "do",
     "t": "`swap_ema()`: raw weights back",
     "ref": "f-swap-ema",
     "sub": "swap_ema"
    },
    {
     "op": "end",
     "t": "return"
    }
   ]
  },
  "swap_ema": {
   "title": "swap_ema()",
   "ref": "f-swap-ema",
   "loc": "Cell 11 · train.py L438–442",
   "steps": [
    {
     "op": "start",
     "t": "def swap_ema()"
    },
    {
     "op": "if",
     "t": "EMA on (ema > 0)?",
     "ref": "f-swap-ema",
     "yes": [
      {
       "op": "loop",
       "t": "for each trainable weight",
       "ref": "f-swap-ema",
       "body": [
        {
         "op": "do",
         "t": "Swap the weight and its EMA copy",
         "ref": "f-swap-ema",
         "code": "tmp = p.detach().clone(); p.copy_(e); e.copy_(tmp)"
        }
       ]
      }
     ],
     "no": [],
     "nl": "final run (ema 0)"
    },
    {
     "op": "end",
     "t": "return"
    }
   ]
  },
  "main_out": {
   "title": "main() · 5 · restore best, save outputs",
   "ref": "m-step5-outputs",
   "loc": "Cell 11 · train.py L543–614",
   "steps": [
    {
     "op": "start",
     "t": "Step 5"
    },
    {
     "op": "loop",
     "t": "for each trainable weight",
     "ref": "m-step5-outputs",
     "body": [
      {
       "op": "do",
       "t": "Copy back its value from the best evaluation",
       "ref": "m-step5-outputs",
       "code": "p.copy_(best[\"state\"][n].to(p.device))"
      }
     ]
    },
    {
     "op": "io",
     "t": "Save val_probs.npy and val_pred.csv",
     "ref": "m-step5-outputs"
    },
    {
     "op": "io",
     "t": "Write metrics.json before the test pass",
     "ref": "c-metrics-first",
     "code": "json.dump(metrics, f, indent=1)"
    },
    {
     "op": "if",
     "t": "`predict_test` (students)?",
     "ref": "cf-predict-paths",
     "yes": [
      {
       "op": "do",
       "t": "`predict(te_docs)`",
       "ref": "f-predict",
       "code": "pt = predict(te_docs)",
       "sub": "predict"
      },
      {
       "op": "if",
       "t": "One prediction per test id?",
       "ref": "c-metrics-first",
       "yes": [],
       "no": [
        {
         "op": "end",
         "t": "Stop: AssertionError"
        }
       ]
      },
      {
       "op": "io",
       "t": "Save test_probs.npy and this model's submission.csv",
       "ref": "cf-predict-paths"
      }
     ],
     "no": [],
     "nl": "teachers"
    },
    {
     "op": "if",
     "t": "`tta_extra` > 0 (variant)?",
     "ref": "cf-infer-variants",
     "yes": [
      {
       "op": "do",
       "t": "Score with extra overlapping windows",
       "ref": "f-predict",
       "code": "pv2 = predict(va_docs, cfg[\"tta_extra\"])",
       "sub": "predict"
      }
     ],
     "no": []
    },
    {
     "op": "loop",
     "t": "try: for each variant switched on (none in the final run)",
     "ref": "cf-infer-variants",
     "body": [
      {
       "op": "do",
       "t": "Snapshots, longer windows, geometric mean or shuffles",
       "ref": "f-predict",
       "code": "pv2 = predict(va_docs, geo=True)",
       "sub": "predict"
      }
     ]
    },
    {
     "op": "if",
     "t": "Any variant raised an error?",
     "ref": "m-variants-done",
     "yes": [
      {
       "op": "io",
       "t": "`log()` it and carry on",
       "ref": "m-variants-done"
      }
     ],
     "no": [
      {
       "op": "io",
       "t": "`log()` the variant scores",
       "ref": "m-variants-done"
      }
     ]
    },
    {
     "op": "io",
     "t": "Add total minutes; rewrite metrics.json",
     "ref": "m-variants-done",
     "code": "metrics[\"total_min\"] = round((time.time() - T0) / 60, 2)"
    },
    {
     "op": "io",
     "t": "`log()` the DONE line (run_all echoes it)",
     "ref": "m-variants-done"
    },
    {
     "op": "end",
     "t": "main() returns"
    }
   ]
  },
  "results": {
   "title": "Cell 16 · results and error analysis",
   "ref": "s13-results",
   "loc": "Cell 16 lines 1–91",
   "steps": [
    {
     "op": "start",
     "t": "Cell 16"
    },
    {
     "op": "do",
     "t": "Sort train by id, as train.py does; labels y",
     "ref": "f-held-out",
     "code": "train_sorted = train.sort_values(\"id\").reset_index(drop=True)"
    },
    {
     "op": "do",
     "t": "Print `summary(TEACHERS)`: the teacher table",
     "ref": "f-finished-summary",
     "code": "print(summary(TEACHERS).to_string(index=False))",
     "sub": "summary"
    },
    {
     "op": "do",
     "t": "`held_out(TEACHERS)`: out-of-fold log-probs",
     "ref": "f-held-out",
     "code": "oof, parts = held_out(TEACHERS)",
     "sub": "held_out"
    },
    {
     "op": "do",
     "t": "have = documents scored; pred = argmax",
     "ref": "d-oof-3fold",
     "code": "have = ~np.isnan(oof[:, 0])\npred = oof[have].argmax(1)"
    },
    {
     "op": "loop",
     "t": "for each family (1,024-token, science)",
     "ref": "d-two-families",
     "body": [
      {
       "op": "io",
       "t": "Print its macro-F1 and accuracy",
       "ref": "d-two-families"
      }
     ],
     "code": "for name, part in parts.items():"
    },
    {
     "op": "io",
     "t": "Print both families: macro-F1 0.8095, acc 0.8116",
     "ref": "m-macro-f1"
    },
    {
     "op": "io",
     "t": "Per-class precision, recall, F1 table",
     "ref": "r-per-class-label7"
    },
    {
     "op": "io",
     "t": "Print the confusion matrix",
     "ref": "r-per-class-label7",
     "code": "cm = confusion_matrix(y[have], pred, labels=list(range(K)))"
    },
    {
     "op": "loop",
     "t": "for each cell (i, j) of the matrix plot",
     "ref": "r-per-class-label7",
     "body": [
      {
       "op": "if",
       "t": "Share ≥ 0.03?",
       "ref": "r-per-class-label7",
       "yes": [
        {
         "op": "do",
         "t": "Write the share in the cell",
         "ref": "r-per-class-label7"
        }
       ],
       "no": []
      }
     ]
    },
    {
     "op": "io",
     "t": "Show the plot; print top-8 confusions, hardest label 7",
     "ref": "r-per-class-label7",
     "code": "w = int(np.argmin(f1c))"
    },
    {
     "op": "end",
     "t": "validation done"
    }
   ]
  },
  "finished": {
   "title": "finished(cfg, need_test)",
   "ref": "f-finished-summary",
   "loc": "Cell 16 lines 10–13",
   "steps": [
    {
     "op": "start",
     "t": "def finished(cfg, need_test=False)"
    },
    {
     "op": "do",
     "t": "Folder out/{exp}/ of this run",
     "ref": "f-finished-summary",
     "code": "d = os.path.join(WORK, \"out\", cfg[\"exp\"])"
    },
    {
     "op": "if",
     "t": "`need_test`?",
     "ref": "f-finished-summary",
     "yes": [
      {
       "op": "do",
       "t": "Also require test_probs.npy",
       "ref": "f-finished-summary"
      }
     ],
     "no": []
    },
    {
     "op": "end",
     "t": "return True only if every required file exists"
    }
   ]
  },
  "summary": {
   "title": "summary(configs)",
   "ref": "f-finished-summary",
   "loc": "Cell 16 lines 16–27",
   "steps": [
    {
     "op": "start",
     "t": "def summary(configs)"
    },
    {
     "op": "loop",
     "t": "for each config",
     "ref": "f-finished-summary",
     "body": [
      {
       "op": "do",
       "t": "`finished(cfg)`?",
       "ref": "f-finished-summary",
       "sub": "finished"
      },
      {
       "op": "if",
       "t": "Finished?",
       "ref": "f-finished-summary",
       "yes": [
        {
         "op": "io",
         "t": "Read metrics.json: params, epochs, F1, minutes",
         "ref": "f-finished-summary"
        }
       ],
       "no": []
      },
      {
       "op": "do",
       "t": "Add the row",
       "ref": "f-finished-summary",
       "code": "rows.append(row)"
      }
     ]
    },
    {
     "op": "end",
     "t": "return the table"
    }
   ]
  },
  "held_out": {
   "title": "held_out(configs) · out-of-fold",
   "ref": "f-held-out",
   "loc": "Cell 16 lines 30–46",
   "steps": [
    {
     "op": "start",
     "t": "def held_out(configs)"
    },
    {
     "op": "loop",
     "t": "for each config",
     "ref": "f-held-out",
     "body": [
      {
       "op": "do",
       "t": "`finished(cfg)`?",
       "ref": "f-finished-summary",
       "sub": "finished"
      },
      {
       "op": "if",
       "t": "Finished?",
       "ref": "f-held-out",
       "yes": [
        {
         "op": "io",
         "t": "Read val_pred.csv ids → row positions",
         "ref": "f-held-out"
        },
        {
         "op": "do",
         "t": "Add log(val_probs + 1e-9) to its family's sum",
         "ref": "f-held-out"
        },
        {
         "op": "do",
         "t": "Count one model for those rows",
         "ref": "f-held-out",
         "code": "n[idx] += 1"
        }
       ],
       "no": [
        {
         "op": "do",
         "t": "Skip it (continue)",
         "ref": "f-held-out",
         "code": "continue"
        }
       ]
      }
     ]
    },
    {
     "op": "loop",
     "t": "for each family",
     "ref": "d-two-families",
     "body": [
      {
       "op": "do",
       "t": "Mean = sum / count; NaN where no model held it out",
       "ref": "f-held-out"
      }
     ]
    },
    {
     "op": "do",
     "t": "both = nanmean over the families",
     "ref": "f-held-out",
     "code": "both = np.nanmean(list(parts.values()), axis=0)"
    },
    {
     "op": "end",
     "t": "return both, parts"
    }
   ]
  },
  "ensemble": {
   "title": "Cell 20 · completeness and ensemble",
   "ref": "s16-ensemble",
   "loc": "Cell 20 lines 1–25",
   "steps": [
    {
     "op": "start",
     "t": "Cell 20"
    },
    {
     "op": "loop",
     "t": "for each teacher and student",
     "ref": "c-completeness",
     "body": [
      {
       "op": "do",
       "t": "`finished(cfg)`? (students also need test probs)",
       "ref": "f-finished-summary",
       "sub": "finished"
      },
      {
       "op": "if",
       "t": "Output files missing?",
       "ref": "c-completeness",
       "yes": [
        {
         "op": "do",
         "t": "Add it to `missing`",
         "ref": "c-completeness"
        }
       ],
       "no": []
      }
     ]
    },
    {
     "op": "if",
     "t": "Any model missing?",
     "ref": "c-completeness",
     "yes": [
      {
       "op": "io",
       "t": "Print WARNING - NOT FINISHED, NOT PART OF THE RESULT",
       "ref": "c-completeness"
      }
     ],
     "no": [
      {
       "op": "io",
       "t": "Print ALL MODELS FINISHED",
       "ref": "c-completeness"
      }
     ]
    },
    {
     "op": "io",
     "t": "Print STATUS: exit codes and minutes",
     "ref": "r-time-split",
     "code": "print(pd.DataFrame(STATUS).T.to_string())"
    },
    {
     "op": "do",
     "t": "Print `summary(STUDENTS)`: diagnostic only",
     "ref": "c-student-leak",
     "code": "print(summary(STUDENTS).to_string(index=False))",
     "sub": "summary"
    },
    {
     "op": "loop",
     "t": "for each student",
     "ref": "d-family-ensemble",
     "body": [
      {
       "op": "do",
       "t": "`finished(cfg, need_test=True)`?",
       "ref": "f-finished-summary",
       "sub": "finished"
      },
      {
       "op": "if",
       "t": "Finished with test probabilities?",
       "ref": "d-family-ensemble",
       "yes": [
        {
         "op": "io",
         "t": "Load its test_probs.npy",
         "ref": "d-family-ensemble"
        },
        {
         "op": "if",
         "t": "Shape (3,300, 11) and all finite?",
         "ref": "d-family-ensemble",
         "yes": [],
         "no": [
          {
           "op": "end",
           "t": "Stop: AssertionError"
          }
         ]
        },
        {
         "op": "do",
         "t": "Add its log-probs to its family's list",
         "ref": "d-family-ensemble"
        }
       ],
       "no": []
      }
     ]
    },
    {
     "op": "if",
     "t": "At least one student used?",
     "ref": "d-family-ensemble",
     "yes": [],
     "no": [
      {
       "op": "end",
       "t": "Stop: AssertionError: no student finished"
      }
     ]
    },
    {
     "op": "do",
     "t": "Mean inside each family, then mean of the families",
     "ref": "d-family-ensemble"
    },
    {
     "op": "do",
     "t": "Label = class with the highest average",
     "ref": "d-family-ensemble",
     "code": "test_pred = ensemble_logp.argmax(1)"
    },
    {
     "op": "loop",
     "t": "for each used student",
     "ref": "r-agreement",
     "body": [
      {
       "op": "io",
       "t": "Print its agreement with the ensemble (93.4–95.3%)",
       "ref": "r-agreement"
      }
     ]
    },
    {
     "op": "end",
     "t": "test predictions ready"
    }
   ]
  },
  "submission": {
   "title": "Cell 22 · submission and checks",
   "ref": "s17-submission",
   "loc": "Cell 22 lines 1–22",
   "steps": [
    {
     "op": "start",
     "t": "Cell 22"
    },
    {
     "op": "do",
     "t": "Table of test ids and predicted label values",
     "ref": "s17-submission"
    },
    {
     "op": "do",
     "t": "`check(submission)` in memory",
     "ref": "c-submission-check",
     "code": "check(submission)",
     "sub": "check"
    },
    {
     "op": "io",
     "t": "Write submission.csv",
     "ref": "s17-submission",
     "code": "submission.to_csv(WORK + \"/submission.csv\", index=False)"
    },
    {
     "op": "do",
     "t": "`check()` the file read back from disk",
     "ref": "c-submission-check",
     "code": "check(pd.read_csv(WORK + \"/submission.csv\"))",
     "sub": "check"
    },
    {
     "op": "io",
     "t": "Print checks passed and predicted documents per label",
     "ref": "r-pred-counts"
    },
    {
     "op": "io",
     "t": "Print models used and total run time (7.92 h)",
     "ref": "r-time-split"
    },
    {
     "op": "end",
     "t": "submission.csv ready"
    }
   ]
  },
  "check": {
   "title": "check(sub) · 8 assertions",
   "ref": "c-submission-check",
   "loc": "Cell 22 lines 4–12",
   "steps": [
    {
     "op": "start",
     "t": "def check(sub)"
    },
    {
     "op": "if",
     "t": "Columns are exactly id, label?",
     "ref": "c-submission-check",
     "yes": [],
     "no": [
      {
       "op": "end",
       "t": "Stop: AssertionError: unexpected columns"
      }
     ]
    },
    {
     "op": "if",
     "t": "Rows = test rows = sample rows (3,300)?",
     "ref": "c-submission-check",
     "yes": [],
     "no": [
      {
       "op": "end",
       "t": "Stop: AssertionError: wrong rows"
      }
     ]
    },
    {
     "op": "if",
     "t": "No missing values?",
     "ref": "c-submission-check",
     "yes": [],
     "no": [
      {
       "op": "end",
       "t": "Stop: AssertionError: missing values"
      }
     ]
    },
    {
     "op": "if",
     "t": "No duplicate ids?",
     "ref": "c-submission-check",
     "yes": [],
     "no": [
      {
       "op": "end",
       "t": "Stop: AssertionError: duplicate ids"
      }
     ]
    },
    {
     "op": "if",
     "t": "ids equal test.csv ids?",
     "ref": "c-submission-check",
     "yes": [],
     "no": [
      {
       "op": "end",
       "t": "Stop: AssertionError: ids differ"
      }
     ]
    },
    {
     "op": "if",
     "t": "ids in sample-submission order?",
     "ref": "c-submission-check",
     "yes": [],
     "no": [
      {
       "op": "end",
       "t": "Stop: AssertionError: wrong order"
      }
     ]
    },
    {
     "op": "if",
     "t": "Labels are integers?",
     "ref": "c-submission-check",
     "yes": [],
     "no": [
      {
       "op": "end",
       "t": "Stop: AssertionError: not integers"
      }
     ]
    },
    {
     "op": "if",
     "t": "Every label occurs in training?",
     "ref": "c-submission-check",
     "yes": [],
     "no": [
      {
       "op": "end",
       "t": "Stop: AssertionError: unknown label"
      }
     ]
    },
    {
     "op": "end",
     "t": "all checks passed"
    }
   ]
  }
 }
};
