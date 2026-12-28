window.MINDMAP_DATA = window.MINDMAP_DATA || {};
window.MINDMAP_DATA.nppe2 = {
 "title": "NPPE-2 · training + inference notebooks",
 "subtitle": "Whisper as a judge: the clean text plus one filler put back, scored by log P(text | audio) with three LoRA-tuned models",
 "root": {
  "id": "nppe2-root",
  "t": "NPPE-2 · disfluency restoration",
  "k": "root",
  "sum": "Hindi audio + clean transcript → verbatim transcript. Training notebook, then inference notebook.",
  "what": "Kaggle <code>disfluency-restoration</code>: 900 training clips and 100 test clips. Each test row gives a Hindi clip and a 'clean' transcript; the answer is the original verbatim transcript with the fillers put back. Scored by WER averaged per clip. Two notebooks, as the course asked: <b>training</b> (Kaggle <code>nppe2-train-six-r1</code> = the ZIP's <code>train.ipynb</code>) and <b>inference</b> (Kaggle <code>disfluency-restoration-inference-three-models</code> v2 = the ZIP's <code>inference.ipynb</code>), which made the leaderboard score: public 0.11183, private 0.20634, rank 30 of 135.",
  "c": [
   {
    "id": "idea",
    "t": "The idea in one picture",
    "k": "decision",
    "loc": "Both notebooks · the method",
    "sum": "Clean text = original minus one listed item; Whisper scores the few texts that rule allows.",
    "what": "<b>Task.</b> A Hindi clip plus a 'clean' transcript → the original verbatim transcript, fillers included. 900 training clips, 100 test clips.<br><b>The rule found in the data.</b> The clean text is the original with <b>one</b> listed item (of 29) deleted <b>everywhere, as a plain substring</b>. So nearly every word of the answer is already given. Only two things are missing: <i>which</i> item, and <i>where</i> it goes.<br><b>The method.</b> Build the few candidate texts the rule allows (the clean text with one listed item put back at one gap). Each fine-tuned Whisper model computes <b>log P(text | audio)</b> by teacher forcing. The gains over the unchanged text are added across three models, and the best candidate wins. Text-only rules repair damaged words; empty rows pick from a panel of filler-only texts.",
    "why": "The clean text already has almost every word right. Free transcription would throw that away and must get every word right. Choosing among a handful of texts that differ by one filler is a far easier problem.",
    "from": "Data observation (training cell 11: 7 damaged test rows, 30 of 100 test rows reproduced exactly). Scoring candidates with a speech model is Beyond the course (my own design). Its pieces are in the course: Whisper (<code>notes/speech/speech-part-2.md</code>), causal LM and teacher forcing (lecture-3 p22–31), WER (<code>notes/notebooks/week-7-lecture-colab.md</code> cells 35–36), LoRA (<code>notes/notebooks/hf-repo/contpretrain-peft-quantize.md</code>).",
    "gone": "Without the rule the task is plain Hindi ASR. My fine-tuned models transcribe freely with 0.28 to 0.30 pooled WER on held-out clips (training cell 21), much worse than copying the clean text.",
    "change": "Three framings were measured. Free transcription: 0.283 to 0.302 pooled WER (cell 21). Aligning the model's own transcript with the clean text and inserting the extra fillers (method v1, fold 0): 0.1773 per clip against 0.2024 text-only (author run notes). Scoring candidates (kept): five-fold 0.179 per clip.",
    "alt": "Tried and rejected on held-out folds: transcript alignment (v1), a ranking loss, the clean text as a Whisper prompt ('hint' mode), LoRA on encoder layers, per-clip and filler-weighted losses, IndicConformer and SPRING Lab Hindi ASR (author run notes, waves 2–5 and 30 Nov).",
    "num": "Five-fold per-clip WER on 894 training clips: copy the clean text 0.251, text-only repair 0.207, three models 0.179.",
    "say": "The clean text is the original with one filler deleted everywhere. So I don't transcribe. I build the few texts the rule allows, and Whisper acts as a judge: the text with the highest log-probability given the audio wins.",
    "ask": [
     [
      "Why not just transcribe the clip?",
      "My fine-tuned models get 0.28 to 0.30 of the words wrong when they transcribe freely. The clean text already gives almost every word, so choosing among a few candidates is easier and more accurate."
     ],
     [
      "What is the model's output? Where is generate()?",
      "There is no generation. For each candidate the model gives logits under teacher forcing, and I add the log-probabilities of the actual tokens. That sum is log P(text | audio); the best candidate wins."
     ]
    ],
    "c": [
     {
      "id": "idea-rule",
      "t": "Cleaning rule: one item, everywhere",
      "k": "data",
      "loc": "Training · Cell 5 host_clean · Cell 11",
      "sum": "Delete every copy of ONE listed item as a plain substring; one-letter items also cut words.",
      "what": "<code>host_clean(text, item) = norm(text.replace(item, \"\"))</code>. Every copy of one listed item is deleted as plain text, then spaces are tidied. Because it is a substring delete, a one-letter item such as ह is also cut out of other words: है becomes ै, हो becomes ो. If the original was only that item (repeated), the clean text is empty.",
      "why": "It is the rule that reproduces the test file. 30 of 100 clean test texts equal a training transcript with one item deleted, and simulating the rule on train gives the same shares of empty and damaged rows as the test file.",
      "from": "Data observation, training notebook cell 11 (also author run notes, 'Consequences of the substring bug').",
      "gone": "Without it there is no way to build training pairs or candidates: train.csv has only the verbatim side.",
      "num": "Simulated on train: 9.2% empty and 7.1% damaged rows. Real test file: 10.0% and 7.0% (cell 11 output).",
      "say": "Train has only the verbatim text, so I needed the organisers' cleaning rule. The broken words in the test file gave it away: one listed filler deleted everywhere, as plain text."
     },
     {
      "id": "idea-scorer",
      "t": "Whisper as a scorer, not a transcriber",
      "k": "decision",
      "loc": "Training · Cell 18 · score_texts()",
      "sum": "log P(text | audio) by teacher forcing; gain = candidate score minus S0 (unchanged text).",
      "what": "A candidate is the 4 prefix tokens + its text tokens + &lt;|endoftext|>. One decoder pass with teacher forcing gives log-probabilities at every position. The log-probabilities of the actual next tokens are added: score = Σ log P(y<sub>t</sub> | y<sub>&lt;t</sub>, audio). <b>S0</b> is the score of the unchanged (or repaired) clean text. A candidate's <b>gain</b> is its score − S0.",
      "why": "A likelihood compares texts that differ by one filler fairly: all shared tokens get nearly the same log-probabilities, so the difference is about the filler and its effect on the next words. Subtracting S0 lets the gains of different models be added.",
      "from": "Teacher forcing and the one-position shift: course lecture-3 p22–31 and pretraining-gpt cell 50 (<code>notes/notebooks/hf-repo/pretraining-gpt.md</code>); per-choice log-likelihood scoring as in <code>notes/notebooks/hf-repo/eval-mmlu-cli.md</code> (MMLU). Using Whisper this way is Beyond the course (my own design).",
      "gone": "Without scoring, the only options are free transcription (0.28 to 0.30 pooled WER) or text-only rules (five-fold 0.207 per clip).",
      "change": "Length is not normalised: a longer candidate adds more negative terms, so an insertion must make the following tokens more likely to win. Length-normalised scores were not tested.",
      "alt": "A CTC scorer (wav2vec2/MMS) was considered; CTC has no text model, so it cannot judge spelling habits. Not run (author run notes, wave 2 notes).",
      "say": "For each candidate I sum the log-probabilities of its tokens given the audio. That is how likely Whisper thinks this exact text is for this clip; I compare it with the unchanged text."
     },
     {
      "id": "idea-metric",
      "t": "WER, averaged per clip",
      "k": "metric",
      "loc": "Competition metric · Cells 5, 14, 23",
      "sum": "WER = (S + D + I) / reference words, computed per clip and then averaged; short clips weigh a lot.",
      "what": "WER = (substitutions + deletions + insertions) / number of words in the reference. The leaderboard computes it for each clip and averages over clips (author run notes and 99). It can exceed 1. The notebooks compute it with their own <code>edit_ops</code> / <code>row_wer</code>.",
      "why": "Per-clip averaging decides the strategy: a missing filler in a 2-word clip costs 0.5, in a 60-word clip 0.017, and an empty clean text copied unchanged costs 1.0. So short and empty rows matter most.",
      "from": "Course: WER in the week-7 notebook <code>notes/notebooks/week-7-lecture-colab.md</code> cells 35–36 (<code>evaluate.load(\"wer\")</code>, which is pooled). Per-clip averaging: confirmed from the copy baseline's public score (author run notes).",
      "gone": "Optimising pooled WER instead would almost ignore short clips (copy baseline: pooled 0.089 against per-clip 0.244 on simulated rows).",
      "change": "Pooled WER (total errors / total words, what <code>evaluate.load(\"wer\")</code> gives) would make short and empty rows almost free: copying the clean text is 0.089 pooled against 0.244 per clip on simulated rows (author run notes). A method tuned on it would aim at long rows, which cost least on the board.",
      "alt": "CER (character error rate) would give part credit for a near spelling (उम्म vs हम्म share letters); not computed here. The course's week-7 notebook uses WER through <code>evaluate</code>.",
      "num": "Empty and 1-to-2-word clips are 22% of clips but 67% of the error (author run notes, scoring memo).",
      "say": "The score is word error rate per clip, then averaged. So a one-word clip counts as much as a long sentence, and the short rows decide the result."
     },
     {
      "id": "idea-prov",
      "t": "Which models make the score",
      "k": "check",
      "loc": "Inference · Cell 23 · Hub folder first-three-models/",
      "sum": "The 3 adapters come from the FIRST run of the same procedure, in three separate Kaggle sessions.",
      "what": "The inference notebook loads three LoRA adapters from Hub folder <code>first-three-models/</code> of <code>your-username/dlp-nppe2-disfluency-restoration</code>. They were trained by the <b>first run of the same procedure</b>: three separate Kaggle sessions (<code>nppe2-full-lv3</code>, <code>nppe2-full-vasm</code>, <code>nppe2-full-vas2</code>), seed 0, all 900 clips, 5 epochs, LoRA r 32, saved unmerged, then copied to the Hub by <code>disfluency-restoration-upload-first-three</code>. The training notebook shown (<code>nppe2-train-six-r1</code>) is that procedure; its own run made the six merged models at the top of the repo (the other final, J2).",
      "why": "It is the honest link between the notebook you show and the weights that made the score.",
      "from": "author notes; session logs.",
      "gone": "Without this link stated, the examiner may assume the training notebook made the submitted weights, which is false.",
      "change": "Loading the six merged models instead (the training notebook's own run) gives the other final, J2: private 0.23442 instead of 0.20634.",
      "alt": "Retrain the three adapters inside the presented training notebook so one notebook made them. Not the hand-in.",
      "num": "First-run training loss, epoch 0 → 4: large-v3 0.314 → 0.049 (10.9 min), Hindi medium 0.289 → 0.020 (6.3 min), Hindi large-v2 0.286 → 0.033 (10.6 min); peak 9.1 GB each.",
      "warn": "It is not true that <code>nppe2-train-six-r1</code> (or <code>train.ipynb</code>) produced the three adapters. Those sessions ran the script form <code>cv_job.py</code>, whose training loop is line for line this notebook's <code>fit</code> apart from the shuffling seed.",
      "say": "My repo holds two sets of models, both made with this training procedure. The three adapters that inference loads are from my first run of it, in three separate Kaggle sessions. The six merged models come from the run of this notebook itself."
     }
    ]
   },
   {
    "id": "train",
    "t": "Training notebook · nppe2-train-six-r1",
    "k": "stage",
    "loc": "Kaggle nppe2-train-six-r1 = the ZIP's train.ipynb (14 code cells)",
    "sum": "31 cells: data → rule → grouped folds → scorer → LoRA fit → loop → results → save. 129.9 min, one T4.",
    "what": "The training procedure, shown first in the viva. It finds the cleaning rule, builds the held-out task, trains a LoRA adapter on the decoder of three Whisper families, checks them on fold 0, trains the final models on all 900 clips (two seeds), merges and saves them. Same 14 code cells as the ZIP's <code>train.ipynb</code> (the ZIP only adds text cells and numbers its cells differently).",
    "why": "The course asked for <code>train.ipynb</code> (fine-tuning) and <code>inference.ipynb</code> (loads the model from the Hub, writes submission.csv) as separate notebooks.",
    "from": "Course hand-in: course grading document; viva defence: author notes; spoken script author notes.",
    "gone": "No way to show how the models were made.",
    "change": "Its own run produced the six merged models (J2, private 0.23442). The three hand-in adapters come from the first run of the same procedure (three sessions).",
    "alt": "One notebook for training and inference: not allowed by the evaluation (no training during evaluation) and much slower to re-run.",
    "num": "Run: 129.9 min on one T4, no error. Log: run log.",
    "warn": "It is not true that this notebook produced the three adapters the inference notebook loads (see the provenance sentence under cell 28).",
    "say": "The training notebook shows the whole procedure: the data, the cleaning rule, validation, the scorer, LoRA training and saving. At the end I say where the three adapters I submitted come from.",
    "ask": [
     [
      "Walk me through the training notebook in one minute.",
      "I find the rule that made the clean text and simulate it on train. I hold out a grouped fold. For each of three Whisper models I cache the encoder, train LoRA on the decoder, score the held-out rows, then train final models on all 900 clips and save them."
     ]
    ],
    "c": [
     {
      "id": "t-md-intro",
      "t": "Md 0–1 · Intro and constraints",
      "k": "stage",
      "loc": "Training · Cells 0–1 (markdown)",
      "sum": "The task, the idea in one paragraph, and how the run meets each competition rule.",
      "what": "Cell 0: the task, what the notebook does (fine-tune Whisper, check on a held-out fold, train final models on all 900 clips, upload to the Hub) and the idea: the model is a <i>scorer</i> of the few texts the cleaning rule allows. Cell 1: a table of constraints: open-source models from the Hub and no APIs; only the competition data; everything sequential on one T4 (GPU 0); seeds and versions printed, deterministic scoring; models on the Hub.",
      "why": "The viva marks 'justify every line'. The intro gives the examiner the map before any code.",
      "from": "Competition rules (author run notes, 'Competition rules'); course hand-in and evaluation conditions (course grading document).",
      "gone": "Nothing breaks; the reader loses the frame and the rule check.",
      "warn": "Cell 0 says the companion <code>inference.ipynb</code> loads 'the models' from the Hub. The models this run saved are the six merged ones (J2). The inference notebook you hand in loads the three adapters of the first run (folder <code>first-three-models/</code>). Say the provenance sentence.",
      "say": "Two notebooks, as the course asked: training, then inference. The training notebook shows the whole procedure: data, the cleaning rule, validation, the scorer, LoRA training and saving.",
      "ask": [
       [
        "Which rules did you have to follow?",
        "Open-source models only, no APIs, only the competition data, and submissions through Kaggle notebooks. I use public Whisper checkpoints, train on train.csv and its audio, and the inference notebook made the submission."
       ]
      ]
     },
     {
      "id": "t-c2",
      "t": "1 · Cell 2 · Setup and versions",
      "k": "stage",
      "loc": "Training · Cell 2",
      "sum": "Installs peft if missing, removes torchao, prints versions and the GPU.",
      "what": "Starts the run timer <code>T_START</code>, installs <code>peft</code> only if it cannot be imported, uninstalls <code>torchao</code>, imports torch / transformers / peft and prints their versions and the GPU name. The inference notebook's cell 2 is the same code.",
      "code": "import subprocess, sys, time\nT_START = time.time()\n\ndef have(m):\n    try:\n        __import__(m)\n        return True\n    except Exception:\n        return False\n\nneed = [p for p in (\"peft\",) if not have(p)]\nif need:\n    subprocess.run([sys.executable, \"-m\", \"pip\", \"install\", \"-q\"] + need)\n# the image ships an old torchao that makes PEFT raise when it builds LoRA layers; it is not needed here\nsubprocess.run([sys.executable, \"-m\", \"pip\", \"uninstall\", \"-y\", \"-q\", \"torchao\"])\nimport torch, transformers, peft\nprint(\"python\", sys.version.split()[0], \"| torch\", torch.__version__, \"| transformers\", transformers.__version__, \"| peft\", peft.__version__)\nprint(\"GPUs visible:\", torch.cuda.device_count(), \"| using\", torch.cuda.get_device_name(0) if torch.cuda.is_available() else \"CPU\")",
      "why": "peft provides LoRA. Printing versions makes the run repeatable. Removing torchao avoids a crash.",
      "from": "Library behaviour (the Kaggle image and PEFT). The course speech notebooks keep a full pip freeze per notebook (<code>Supplementary Content/Notebooks/Week-N_lecture_colab_requirements.txt</code>).",
      "gone": "Without peft, <code>from peft import ...</code> in cell 19 fails. Without the uninstall, PEFT raised an error while building LoRA layers on this image.",
      "change": "Pinning exact versions (pip install peft==0.21.2) would be stricter; not done because the image already had working versions. Not tested.",
      "alt": "A pinned requirements cell, as the course Week-6 notebook does; not needed here.",
      "num": "Printed: python 3.13.16 | torch 2.11.0+cu130 | transformers 5.20.2 | peft 0.21.2; GPUs visible: 2 | using Tesla T4 (run log).",
      "warn": "'GPUs visible: 2': Kaggle gave two T4s, but the code uses <code>cuda:0</code> only (<code>DEV</code> in cell 18). One T4 does all the work; there is no DataParallel.",
      "say": "Setup installs peft if needed, removes an old torchao that broke peft, and prints the versions and the GPU, so anyone can repeat the run.",
      "ask": [
       [
        "Why uninstall torchao?",
        "The Kaggle image had an old torchao that made PEFT raise an error when it built the LoRA layers. Nothing here needs it."
       ],
       [
        "Two GPUs are visible. Did you use both?",
        "No. DEV is cuda:0 everywhere and there is no DataParallel. One T4 does all the work."
       ]
      ]
     },
     {
      "id": "t-c3",
      "t": "2 · Cell 3 · Configuration",
      "k": "stage",
      "loc": "Training · Cell 3",
      "sum": "Seed, 5 folds (fold 0 held out), 90 probed rows, Hub repo, and MEMBERS: three Whisper families.",
      "what": "All settings in one place: <code>SEED = 0</code>; 5 folds with fold 0 held out; 90 held-out rows get full candidate scoring; the Hub repo and local save folder; and <code>MEMBERS</code>, one dict per Whisper family with its base checkpoint, processor, LoRA rank, epochs, learning rate, micro-batch, accumulation and seeds. Then Python, NumPy and torch are seeded.",
      "code": "SEED = 0\nN_FOLDS, VAL_FOLD = 5, 0\nPROBE_VAL_ROWS = 90          # held-out rows that get the full candidate scoring (the rest only get a transcript)\nHUB_REPO = \"your-username/dlp-nppe2-disfluency-restoration\"\nHUB_DIR = \"/kaggle/working/hub\"\nMEMBERS = [\n    {\n        \"name\": \"whisper-large-v3\",\n        \"base\": \"openai/whisper-large-v3\",\n        \"processor\": \"openai/whisper-large-v3\",\n        \"lora_r\": 32,\n        \"epochs\": 5,\n        \"lr\": 0.0003,\n        \"bs\": 4,\n        \"accum\": 2,\n        \"seeds\": [\n            0,\n            1\n        ]\n    },\n...\n]\n\nimport random, numpy as np\nrandom.seed(SEED); np.random.seed(SEED); torch.manual_seed(SEED)",
      "why": "One configuration cell means every later cell reads the same values, and the examiner can see every choice at once. The values were chosen on held-out folds (section 6).",
      "from": "My own experiments (author run notes five-fold sweeps; table in markdown cell 16). Seeding is course practice (the course notebooks fix seeds before training).",
      "gone": "Every later cell refers to these names; the notebook would not run.",
      "change": "See the child nodes: each value has its own measured alternatives.",
      "alt": "A YAML/JSON config file (the script form <code>cv_job.py</code> used plans like that); one cell is simpler to read on Kaggle.",
      "say": "Seed 0, five folds, and fold 0 is studied in detail. MEMBERS lists three Whisper models, all with LoRA rank 32, 5 epochs and learning rate 3e-4, and an effective batch of 8.",
      "ask": [
       [
        "Why these three models?",
        "Each was the best of its kind on held-out rows (0.133, 0.138, 0.139 against 0.161 for text only). They are different models trained on different data, so their errors differ; added together they reached 0.127."
       ],
       [
        "Why two seeds?",
        "Two runs of the same recipe disagree on about one row in five, mostly on which filler. The six-model set adds both seeds' scores. The hand-in uses one seed per family."
       ]
      ],
      "c": [
       {
        "id": "t-c3-seed",
        "t": "SEED · folds · PROBE_VAL_ROWS",
        "k": "config",
        "loc": "Training · Cell 3",
        "sum": "Seed 0; 5 folds with fold 0 held out; 90 held-out rows get full candidate scoring.",
        "what": "<code>SEED = 0</code> seeds Python, NumPy and torch. <code>N_FOLDS, VAL_FOLD = 5, 0</code>: the clips are split into 5 folds (cell 14) and fold 0 is held out. <code>PROBE_VAL_ROWS = 90</code>: full candidate scoring is slow, so 90 random held-out rows get it; every held-out row still gets a free transcript.",
        "code": "SEED = 0\nN_FOLDS, VAL_FOLD = 5, 0\nPROBE_VAL_ROWS = 90          # held-out rows that get the full candidate scoring (the rest only get a transcript)",
        "why": "One fold keeps this notebook inside one Kaggle session; the five-fold numbers come from earlier runs of the same code. 90 probed rows bound the time of the probe step.",
        "gone": "Without a held-out fold the notebook would have no honest score of its own.",
        "change": "All 5 folds: about 5 times the fold-model time (each fold model takes 5.4 to 8.7 min to train plus probing); done separately in the five-fold runs (0.179). More probed rows narrow the estimate: even on 418 rows a paired bootstrap gave a 90% interval of about ±0.01 for the three-model gain (author run notes), so 84 rows are noisier still.",
        "alt": "Hold out another fold, or all five (done separately: five-fold 0.179 for three models).",
        "say": "Five folds, and fold 0 is held out in this notebook. Ninety held-out rows get the full candidate scoring, because it is slow."
       },
       {
        "id": "t-c3-hub",
        "t": "HUB_REPO · HUB_DIR",
        "k": "config",
        "loc": "Training · Cell 3",
        "sum": "Where the merged models are saved locally and which Hub repository they go to.",
        "what": "<code>HUB_REPO</code> is the Hugging Face model repository; <code>HUB_DIR</code> is the local folder where cell 21 saves one sub-folder per final model plus <code>members.json</code>, and cell 28 uploads it.",
        "code": "HUB_REPO = \"your-username/dlp-nppe2-disfluency-restoration\"\nHUB_DIR = \"/kaggle/working/hub\"",
        "why": "The course hand-in requires the fine-tuned model on a public Hub repo, loaded by inference.ipynb (course grading document, Evaluation Conditions 2).",
        "gone": "Nothing to upload; the inference notebook could not load the models.",
        "change": "A different repo name only changes the URL. The same repo also holds the folder <code>first-three-models/</code> that the hand-in inference loads.",
        "alt": "One repo per model, or a Kaggle Model or Dataset; the course asks for a Hugging Face repo."
       },
       {
        "id": "t-c3-members",
        "t": "MEMBERS: three Whisper families",
        "k": "model",
        "loc": "Training · Cell 3 · MEMBERS",
        "sum": "openai/whisper-large-v3, vasista22/whisper-hindi-medium, vasista22/whisper-hindi-large-v2.",
        "what": "Each member names a base checkpoint and the processor of the OpenAI model it comes from. The two Hindi checkpoints are fine-tunes of <code>openai/whisper-medium</code> and <code>openai/whisper-large-v2</code>, so they share their mel settings and tokenizer.",
        "why": "Each was the best of its kind on held-out rows in the earlier five-fold sweep, and they differ in data and size, so their mistakes differ and adding their gains helps (three added: 0.127 against 0.133 for the best single one, on 418 held-out rows with text).",
        "from": "My own five-fold sweep (markdown cell 16; author run notes). The checkpoints come from the Hugging Face Hub (Beyond the course; the course uses Whisper base via faster_whisper in week 6 and whisper-tiny in graded assignment 7, <code>practice/Week 7 Assignment/</code>).",
        "gone": "One model alone: 0.113 to 0.123 on fold 0's 84 rows, against 0.098 for three added (cell 23).",
        "change": "large-v3-turbo with a full-decoder fine-tune scored 0.139 to 0.144; whisper-small and medium loop on these clips without fine-tuning (zero-shot pooled WER 2.36 and 1.53).",
        "alt": "IndicConformer (CTC; pooled WER 0.268 without fine-tuning, the best untuned model) and SPRING Lab's Hindi model: both write every hum as हम्म, so they cannot choose a filler; tested and dropped (author run notes, 30 Nov). facebook/mms-1b-all (CTC): zero-shot 0.506 with 22 fillers; not fine-tuned.",
        "say": "I use three Whisper models: OpenAI's large-v3 and two Hindi fine-tunes. They make different mistakes, so adding their scores helps.",
        "c": [
         {
          "id": "t-m-lv3",
          "t": "openai/whisper-large-v3",
          "k": "model",
          "loc": "Training · Cell 3 · MEMBERS[0]",
          "sum": "1,578M parameters, 32 decoder layers of width 1,280, 128 mel bins; best single model (0.133).",
          "what": "OpenAI's multilingual Whisper large-v3: 32 decoder layers, d_model 1,280, FFN 5,120, log-mel input with 128 bins. Own processor. LoRA r 32 on the decoder gives 34.1M trainable weights. Micro-batch 4 × accumulation 2.",
          "why": "Best single model in the sweep (0.133 on 418 held-out rows with text). Zero-shot it already wrote the most listed fillers of any model tried (49 of 1,345 in train).",
          "from": "Hugging Face Hub, Beyond the course. Zero-shot numbers: author run notes, 'Zero-shot on the 900 train clips'.",
          "gone": "Only the two Hindi models: not tested. Expected between the best single Hindi model (0.138) and the three (0.127) on the 418 held-out rows with text.",
          "change": "Other settings for this family (wave 1, 418 rows): r 16 / 3 epochs 0.1386; r 64 / 8 epochs 0.1405; encoder cut to 750 frames 0.1460; r 32 / 5 epochs 0.1333 (kept).",
          "alt": "large-v3-turbo (4 decoder layers) with the full decoder trained: 0.1394 (5 epochs) and 0.1438 (10), much faster (4 to 6 min per fold). openai/whisper-large-v2: not tried.",
          "num": "Zero-shot pooled WER on train 0.445. Fold model: free transcription pooled WER 0.283; probe decision 0.1158 on fold 0's 84 rows.",
          "say": "Large-v3 is the strongest multilingual Whisper. After fine-tuning it was the best single model."
         },
         {
          "id": "t-m-vasm",
          "t": "vasista22/whisper-hindi-medium",
          "k": "model",
          "loc": "Training · Cell 3 · MEMBERS[1]",
          "sum": "784M parameters, 24 decoder layers of width 1,024, 80 mel bins; processor of openai/whisper-medium.",
          "what": "A Hindi fine-tune of whisper-medium: 24 decoder layers, d_model 1,024, FFN 4,096, 80 mel bins. LoRA r 32 gives 20.4M trainable weights. Micro-batch 8 × accumulation 1 (smaller model, fits).",
          "why": "Second-best family (0.138) and the fastest (whole family 30.5 min in this run). A smaller, Hindi-trained model makes different errors from large-v3.",
          "from": "Hugging Face Hub, Beyond the course.",
          "gone": "Dropping it: not tested. On fold 0 it was the best model on damaged rows (0.085 against 0.127 and 0.133), so those rows would lose most.",
          "change": "openai/whisper-medium instead of the Hindi fine-tune: zero-shot pooled WER 1.528 (it loops on these clips); not fine-tuned.",
          "alt": "whisper-small with all weights trained: held-out transcript pooled WER 0.379 on fold 0 against 0.283 for large-v3 with LoRA (author run notes, first results). Not used as a scorer.",
          "num": "Zero-shot pooled WER on train 0.489 (7 fillers written). Fold model: pooled WER 0.302; probe 0.1225 on fold 0's 84 rows; best on damaged rows (0.085).",
          "say": "The Hindi medium model is smaller but trained on Hindi, so it adds a different opinion."
         },
         {
          "id": "t-m-vas2",
          "t": "vasista22/whisper-hindi-large-v2",
          "k": "model",
          "loc": "Training · Cell 3 · MEMBERS[2]",
          "sum": "1,577M parameters, 32 × 1,280, 80 mel bins; processor of openai/whisper-large-v2.",
          "what": "A Hindi fine-tune of whisper-large-v2: same shape as large-v3 but 80 mel bins and the large-v2 tokenizer. LoRA 34.1M trainable. Micro-batch 4 × accumulation 2.",
          "why": "0.139 in the sweep, close to the others, with different training data; on fold 0 it was the best single model (0.1132).",
          "from": "Hugging Face Hub, Beyond the course.",
          "gone": "Dropping it: not tested. On fold 0 it was the best single model (0.1132), so this fold would likely lose most.",
          "change": "openai/whisper-large-v2 as the base instead of the Hindi fine-tune: not tried.",
          "alt": "IndicConformer or SPRING Lab's model as a third family: tested and dropped, they write every hum as हम्म (author run notes).",
          "num": "Zero-shot pooled WER on train 0.451 (19 fillers). Fold model: pooled WER 0.296; probe 0.1132.",
          "say": "The Hindi large-v2 model is the third opinion; on fold 0 it was the best single model."
         }
        ]
       },
       {
        "id": "t-c3-hp",
        "t": "lora_r 32 · epochs 5 · lr 3e-4",
        "k": "config",
        "loc": "Training · Cell 3 · MEMBERS",
        "sum": "Same LoRA rank, epochs and learning rate for all three families, chosen on held-out folds.",
        "what": "<code>lora_r</code> is the LoRA rank (α = 2r is set in <code>load_member</code>); <code>epochs</code> passes over the training rows; <code>lr</code> the peak AdamW learning rate.",
        "code": "        \"lora_r\": 32,\n        \"epochs\": 5,\n        \"lr\": 0.0003,",
        "why": "Chosen on held-out folds: r 32 with 5 epochs scored 0.133; r 16 with 3 epochs 0.139; r 64 with 8 epochs 0.141. More capacity and more epochs started to overfit 900 clips. LoRA takes a higher lr than full fine-tuning because the adapter starts at zero and is small.",
        "from": "My own sweep (markdown cell 16). The course LoRA example uses r 16, α 32 (<code>notes/notebooks/hf-repo/contpretrain-peft-quantize.md</code> cell 66).",
        "gone": "These are required keys; <code>fit</code> and <code>load_member</code> read them.",
        "change": "r 16 / 3 epochs: 0.139. r 64 / 8 epochs: 0.141. r 32 / 5 epochs: 0.133 (kept). Other learning rates: not tested; a much higher lr would be expected to make the fp16 training unstable.",
        "alt": "Full fine-tuning of the decoder (turbo: 0.139 to 0.144), or other learning rates (not tested). The course's LoRA example uses r 16, α 32 on q/v only (contpretrain cell 66).",
        "say": "Rank 32, five epochs, learning rate 3e-4, chosen on held-out folds: smaller and larger set-ups were both worse."
       },
       {
        "id": "t-c3-batch",
        "t": "bs × accum = 8 · seeds [0, 1]",
        "k": "config",
        "loc": "Training · Cell 3 · MEMBERS",
        "sum": "Large models 4 × 2, medium 8 × 1: effective batch 8 for all. Final models trained once per seed.",
        "what": "<code>bs</code> is the micro-batch, <code>accum</code> the number of micro-batches whose gradients are added before one optimizer step. <code>seeds</code>: the final adapter is trained once per seed on all 900 clips (six final models in all).",
        "code": "        \"bs\": 4,\n        \"accum\": 2,\n        \"seeds\": [\n            0,\n            1\n        ]",
        "why": "Whisper pads every clip to 30 s (1,500 encoder frames), so cross-attention dominates memory: a large model needed 13.5 GB at batch 8 (author run notes). Micro-batch 4 × 2 keeps the same effective batch with a peak of 9.1 GB on the 15 GB T4. The medium model fits 8 × 1.",
        "from": "Effective batch = per-device batch × accumulation is course material (week-8 notebook cell 46: 8 × 4 = 32; <code>notes/pyq-quiz2/ANALYSIS.md</code> T6). Memory numbers: author run notes.",
        "gone": "Without accumulation the large models would train with batch 4 (noisier steps) or run out of memory at batch 8.",
        "change": "Seeds: one seed per family is the hand-in set (five-fold 0.179); both seeds added is the six-model set (0.174, 90% CI 0.157 to 0.192).",
        "alt": "Gradient checkpointing to fit batch 8 at once (slower; not tested). More than two seeds: not tried.",
        "warn": "The accumulation counter restarts every epoch. With 225 micro-batches per epoch (900 / 4) the last one is carried into the next epoch, so a large-model final run makes 560 updates against the 562 planned (see fit → accumulation).",
        "say": "Effective batch 8 for every model: micro-batch 4 with two accumulation steps for the large models, 8 for the medium one, to stay inside T4 memory."
       }
      ]
     },
     {
      "id": "t-c5",
      "t": "3 · Cell 5 · Shared text helpers",
      "k": "stage",
      "loc": "Training · Cell 5 (= Inference · Cell 8, identical)",
      "sum": "Text tools shared word for word by both notebooks: the rule, WER, repair, known rows, decision rules.",
      "what": "Pure-Python helpers, no model: text tidying, the cleaning rule <code>host_clean</code>, item matching, word-level WER, the Devanagari checks and the dictionary repair <code>TextRestorer</code>, the rows known from the rule (<code>known_originals</code>), and the three decision rules that turn model scores into text (<code>probe_decide</code>, <code>ensemble_decide</code>, <code>panel_pick</code>). The inference notebook's cell 8 is the same code (checked: identical source).",
      "code": "import csv, glob, json, math, os, random, time, unicodedata\nfrom collections import Counter, defaultdict\n...\ndef host_clean(text, item):\n    \"\"\"The cleaning rule found in the data: delete every occurrence of ONE listed item as a plain substring.\"\"\"\n    return norm(text.replace(item, \"\"))\n...\nclass TextRestorer:\n...\ndef probe_decide(rec, tau_long=0.0, tau2=5.0, short_words=8):\n...\ndef ensemble_decide(recs, tau_long=0.0, short_words=8):\n...\ndef panel_pick(score_lists, texts, prior, items, prior_weight=1.0):",
      "why": "Training validates the decision rules and inference applies them. Sharing one cell word for word means the rule that was validated is exactly the rule that was submitted.",
      "from": "My own code. WER follows the course definition (week-7 notebook cells 35–36); the rest is Beyond the course (built from data observations in cells 8 and 11).",
      "gone": "Every later cell calls these functions; nothing would run.",
      "change": "Splitting them into a .py module would be cleaner, but Kaggle notebooks must run top to bottom without extra files (evaluation condition 3, course grading document), so they live in a cell.",
      "alt": "Using jiwer for WER (as the course does); the Kaggle image had no jiwer (author run notes), and the per-clip average needs a per-row WER anyway.",
      "say": "Cell 5 holds the shared text helpers. Training and inference use the same code, so the rule I validate is exactly the rule I submit.",
      "ask": [
       [
        "Why is the same cell in both notebooks?",
        "So training and inference treat text in exactly the same way. The decision rule I validated on held-out rows is the same code that wrote submission.csv."
       ],
       [
        "Which helper is the most important?",
        "host_clean, the cleaning rule. Everything follows from it: the simulated training pairs, the feasible items, the known rows."
       ]
      ],
      "c": [
       {
        "id": "h-norm",
        "t": "norm · read_csv · strip_punct",
        "k": "func",
        "loc": "Training · Cell 5 = Inference · Cell 8 · norm()",
        "sum": "Collapse spaces; read CSV as strings without a BOM; strip punctuation at token edges.",
        "what": "<code>norm(s)</code> = <code>\" \".join(s.split())</code>: collapses runs of spaces, tabs and newlines. <code>read_csv</code> opens with <code>utf-8-sig</code> (drops a byte-order mark, so the first column is <code>id</code>, not <code>\\ufeffid</code>) and returns a list of dicts of strings. <code>strip_punct</code> removes the marks in <code>PUNCT</code> (ASCII marks, the danda ।, ellipsis, hyphen and dash) from both ends of a token.",
        "code": "PUNCT = \".,!?\" + chr(0x0964) + chr(0x2026) + \"-\" + chr(0x2013) + \":;\" + chr(0x3002)      # ASCII marks, danda, ellipsis, hyphen, dash, ideographic full stop\n\ndef norm(s):\n    return \" \".join(s.split())\n\ndef read_csv(path):\n    with open(path, encoding=\"utf-8-sig\", newline=\"\") as f:\n        return list(csv.DictReader(f))\n\ndef strip_punct(tok):\n    return tok.strip(PUNCT)",
        "why": "Every later step compares strings exactly (<code>host_clean(t, d) == clean</code>) and counts words. A double space would make two identical texts differ. The csv module keeps ids such as <code>0055261597</code> as strings, with their leading zeros.",
        "from": "Python standard library; data observation (ids have leading zeros, author run notes 'Data').",
        "gone": "Exact matches would fail on stray spaces; a BOM would rename the id column and cause a KeyError.",
        "change": "pandas.read_csv without dtype=str would turn ids into integers and drop the leading zeros, so the submission ids would not match.",
        "alt": "pandas <code>read_csv(dtype=str, keep_default_na=False)</code> would also work. Without <code>keep_default_na=False</code> an empty clean text becomes NaN instead of an empty string. Unicode NFC normalisation of every text was not applied (not tested; it matters only if the files mix composed and decomposed forms of the same letter).",
        "say": "norm tidies spaces so that exact string comparisons work. read_csv keeps the ids as strings."
       },
       {
        "id": "h-host",
        "t": "host_clean: the cleaning rule",
        "k": "func",
        "loc": "Training · Cell 5 = Inference · Cell 8 · host_clean()",
        "sum": "norm(text.replace(item, \"\")): delete every copy of one item as a plain substring.",
        "what": "Deletes every occurrence of one listed item from a text, as a plain substring with no word boundaries, then tidies spaces. It is used to simulate clean texts on train (<code>simulate</code>), to verify known rows, and inside the pair rebuild.",
        "code": "def host_clean(text, item):\n    \"\"\"The cleaning rule found in the data: delete every occurrence of ONE listed item as a plain substring.\"\"\"\n    return norm(text.replace(item, \"\"))",
        "why": "It reproduces the test file exactly: 30 of 100 clean test texts are a training transcript passed through it, and the 7 damaged test rows (है → ै) are what a substring delete of ह does.",
        "from": "Data observation (training cell 11; author run notes 'Consequences of the substring bug').",
        "gone": "No way to make training pairs, no feasibility filter, no known rows.",
        "change": "A word-boundary delete (only whole tokens) would never damage words, so it could not explain the 7 damaged test rows or several of the 30 exact matches. Expected, not run as a separate test.",
        "alt": "Deleting all listed fillers at once (the 'normal' cleaning) does not reproduce the test file: 22 of 100 clean test texts still contain a listed filler.",
        "say": "host_clean is the organisers' rule as I found it: replace the item with nothing, everywhere, then tidy the spaces.",
        "ask": [
         [
          "Why a substring delete and not a word delete?",
          "Because the test file shows broken words like ै and ो. Only a plain substring delete of the letter ह makes है into ै."
         ]
        ]
       },
       {
        "id": "h-tokc",
        "t": "token_candidates",
        "k": "func",
        "loc": "Training · Cell 5 = Inference · Cell 8 · token_candidates()",
        "sum": "Listed items present in a text as whole tokens; fallback: multi-character items present as substrings.",
        "what": "Strips punctuation from each token and returns the listed items that occur as a whole-token sequence (multi-word items such as <code>हूं हूं</code> are matched as token runs). If none does, it falls back to items longer than one character that occur anywhere as substrings.",
        "code": "def token_candidates(text, items):\n    \"\"\"Listed items that occur in the text as whole tokens (punctuation at token edges ignored).\"\"\"\n    toks = [strip_punct(t) for t in text.split()]\n    out = []\n    for d in items:\n        seq = d.split()\n        if any(toks[i:i + len(seq)] == seq for i in range(len(toks) - len(seq) + 1)):\n            out.append(d)\n    return out or [d for d in items if len(d) > 1 and d in text]",
        "why": "<code>simulate</code> must delete an item that really is a filler in the transcript. A plain substring test would pick ह for almost every row that contains है.",
        "from": "My own code; data observation.",
        "gone": "simulate would choose items hidden inside words far too often, so the simulated rows would stop matching the test file (expected; not run).",
        "change": "A plain substring test instead of whole tokens would make <code>simulate</code> pick items hidden inside words (ह inside है) far more often, so the simulated share of damaged rows would rise well above the test file's 7.0% (expected; not run). Without the substring fallback, rows whose only filler is not a clean token would get no simulated item (expected to be few; not counted).",
        "alt": "A regular expression with word boundaries, or Whisper's tokenizer. Splitting on spaces is simpler and exact for space-separated Hindi text. Not tested.",
        "num": "Counting with it in cell 8 gives the item frequencies: हम्म 180 rows, उम्म 113, हां 111, अह 108, ह 98 … अन्न 1.",
        "say": "token_candidates finds the listed fillers that really appear as words in a transcript."
       },
       {
        "id": "h-broken",
        "t": "broken_tokens",
        "k": "func",
        "loc": "Training · Cell 5 = Inference · Cell 8 · broken_tokens()",
        "sum": "Tokens that start with a combining mark (Unicode Mn/Mc): impossible in real Hindi text.",
        "what": "Returns the tokens whose first character has Unicode category Mn or Mc, for example a lone vowel sign ै. Real Devanagari words never start like that. It only checks the first character; <code>violations</code> (below) also catches a vowel sign in the middle of a word after a non-consonant.",
        "code": "def broken_tokens(text):\n    \"\"\"Tokens that start with a combining mark: impossible in real Devanagari text, a sign of the substring deletion.\"\"\"\n    return [t for t in text.split() if unicodedata.category(t[0]) in (\"Mn\", \"Mc\")]",
        "why": "It is the fingerprint of a one-letter deletion. It found the 7 damaged test rows (cell 11) and labels the 'damaged words' group in validation (<code>group_of</code>).",
        "from": "Data observation; Python <code>unicodedata</code>.",
        "gone": "The damaged rows would not be detected or reported as a group.",
        "change": "Testing every character instead of only the first would flag more words. The repair does not use this function (<code>restore_info</code> uses <code>violations</code>), so a change here only moves rows between the 'damaged' and other groups of the validation report and changes the printed count of damaged test rows (7). No prediction changes (from reading the code).",
        "alt": "A Hindi word list or spell-checker from outside: not allowed (competition rule 3, no external data, author run notes). The only allowed dictionary is the training transcripts, which TextRestorer uses.",
        "say": "A word that starts with a vowel sign cannot be real Hindi, so it shows where a letter was deleted."
       },
       {
        "id": "h-wer",
        "t": "edit_ops + row_wer (the metric)",
        "k": "func",
        "loc": "Training · Cell 5 = Inference · Cell 8 · edit_ops(), row_wer()",
        "sum": "Word-level Levenshtein distance by dynamic programming; row WER = edits / reference words.",
        "what": "<code>edit_ops</code> fills the classic edit-distance table one row at a time: each cell is the minimum of a deletion (above + 1), an insertion (left + 1) and a match or substitution (diagonal + 0 or 1). <code>row_wer</code> splits both texts into words and divides the distance by the reference length.",
        "code": "def edit_ops(ref, hyp):\n    n, m = len(ref), len(hyp)\n    prev = list(range(m + 1))\n    for i in range(1, n + 1):\n        cur = [i] + [0] * m\n        for j in range(1, m + 1):\n            cur[j] = min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ref[i - 1] != hyp[j - 1]))\n        prev = cur\n    return prev[m]\n\n\ndef row_wer(ref, hyp):\n    a = ref.split()\n    return edit_ops(a, hyp.split()) / max(1, len(a))",
        "why": "The leaderboard averages WER per clip, so I need the WER of one row; averaging row_wer over rows (<code>report</code>) reproduces the competition metric.",
        "from": "Course: WER = (S + D + I) / N in the week-7 notebook (<code>notes/notebooks/week-7-lecture-colab.md</code> cells 35–36, <code>evaluate.load(\"wer\")</code>). The DP is the standard Levenshtein algorithm.",
        "gone": "No validation numbers at all.",
        "change": "Pooled WER (sum of edits / sum of words, what <code>evaluate</code> gives) would weigh long clips more; copy baseline pooled ≈ 0.09 against 0.25 per clip.",
        "alt": "jiwer, as in the course; not installed on the Kaggle image, and the DP is 9 lines.",
        "say": "row_wer is word error rate for one clip: the minimum number of word edits, divided by the number of words in the reference.",
        "ask": [
         [
          "Why max(1, len(a))?",
          "A guard against dividing by zero for an empty reference. Real references are never empty here."
         ],
         [
          "A 1-word reference and an empty prediction: what is the row WER?",
          "One deletion over one word = 1.0. That is why empty clean texts cost 1.0 when copied."
         ]
        ]
       },
       {
        "id": "h-run",
        "t": "is_item_run · insert_at",
        "k": "func",
        "loc": "Training · Cell 5 = Inference · Cell 8 · is_item_run(), insert_at()",
        "sum": "Is a text one item repeated? Insert an item before given word positions (the candidate builder).",
        "what": "<code>is_item_run(words, items)</code> returns the item if the words are that item repeated (longest items first), else None. <code>insert_at(words, x, gaps)</code> puts item x before word index g for each gap, from right to left so indices stay valid: gap 0 = before the first word, gap len(words) = after the last. Two equal gaps insert two copies side by side.",
        "code": "def is_item_run(words, items):\n    \"\"\"If the words are one listed item repeated (for example the same filler three times), return that item.\"\"\"\n    for d in sorted(items, key=lambda x: -len(x.split())):\n        seq = d.split()\n        if words and len(words) % len(seq) == 0 and words == seq * (len(words) // len(seq)):\n            return d\n    return None\n\n\ndef insert_at(words, x, gaps):\n    w = list(words)\n    for g in sorted(gaps, reverse=True):\n        w[g:g] = [x]\n    return \" \".join(w)",
        "why": "insert_at builds every candidate text. is_item_run finds filler-only transcripts: an empty clean text means the original was one item repeated, so only such texts can be the answer.",
        "from": "My own code.",
        "gone": "No candidates; no prior and no panel choice for empty rows.",
        "change": "insert_at works right to left so earlier gaps keep their indices; going left to right without shifting would put the second copy of a two-gap candidate one word off. is_item_run tries longer items first; the order only decides which item it names for runs such as ह ह ह ह ह ह. Its callers (panel_pick, the prior counts) only ask whether a text is a run, so no prediction changes (from reading the code).",
        "alt": "Keep candidates as word lists and join them once at the end; same texts.",
        "say": "insert_at builds a candidate by putting a filler back at a gap. is_item_run checks whether a text is just one filler repeated."
       },
       {
        "id": "h-known",
        "t": "known_originals",
        "k": "func",
        "loc": "Training · Cell 5 = Inference · Cell 8 · known_originals()",
        "sum": "Rows whose original follows from the rule alone: a training twin, or a pair of test rows.",
        "what": "Returns {row id: (original, how it is known)}. Route 1: exactly one training transcript reduces to the row's clean text by deleting one item. Route 2: two rows of at least 5 words (and at most 12 words apart in length) are the same utterance with <i>different</i> items deleted, so each shows what the other lost. Route 1 wins if both apply (<code>setdefault</code>).",
        "code": "def known_originals(rows, train_refs, items):\n    \"\"\"{row id: (original, how it is known)} for rows whose original is pinned down by the cleaning rule:\n    (1) one training transcript reduces to the row's clean text, (2) another row is the same utterance with a\n    different item deleted. Every result is checked: deleting one item from it must give back the clean text.\"\"\"\n    out = {}\n    for r in rows:\n        texts = sorted({t for t, _ in train_matches(r[\"clean\"], train_refs, items)})\n        if len(texts) == 1:\n            out[r[\"id\"]] = (texts[0], \"same utterance in the training file\")\n    long_rows = [r for r in rows if len(r[\"clean\"].split()) >= KNOWN_MIN_WORDS]\n    for i, a in enumerate(long_rows):\n        for b in long_rows[i + 1:]:\n            if abs(len(a[\"clean\"].split()) - len(b[\"clean\"].split())) > 12:\n                continue\n            p = pair_original(a[\"clean\"], b[\"clean\"], items)\n            if p:\n                for r in (a, b):\n                    out.setdefault(r[\"id\"], (p[0], \"same utterance twice in this file, items %s and %s deleted\" % (p[1], p[2])))\n    return out",
        "why": "Some utterances recur (only 801 of 900 training transcripts are distinct; 9 test clips have audio identical to a training clip). When the rule pins the original down, no model guess is needed.",
        "from": "Data observation (author run notes 'Twins'); my own code. Uses only competition data.",
        "gone": "10 test rows would be answered by the models alone; they were exact on 4 of them, so up to 6 rows would keep model errors (inference cell 29).",
        "change": "Requiring 2 matches, or dropping route 2, would fix fewer rows (8 from train, 2 from pairs in the run).",
        "alt": "Match by audio: README found 9 test clips whose audio file is identical (same md5) to a training clip, all reproduced by deleting one item from that transcript. The text match finds such rows without hashing audio. Or skip the lookup and trust the models (they were exact on 4 of the 10).",
        "warn": "Examiners may call it a leak. It reads no test label: it uses the training transcripts and the rule, and every result is checked by re-applying the rule (assert in inference cell 20).",
        "say": "Some test sentences also occur in the training file. If deleting one filler from a training transcript gives exactly the clean text, I know the original without any model.",
        "c": [
         {
          "id": "h-trainm",
          "t": "train_matches · KNOWN_MIN_WORDS",
          "k": "func",
          "loc": "Training · Cell 5 = Inference · Cell 8 · train_matches()",
          "sum": "Training transcripts that become the clean text when one item is deleted; only for ≥ 5 words.",
          "what": "For a clean text of at least <code>KNOWN_MIN_WORDS = 5</code> words, tries every training transcript that is at least as long and every item that is in it but not in the clean text; a match is <code>host_clean(t, d) == clean</code>.",
          "code": "KNOWN_MIN_WORDS = 5\n\n\ndef train_matches(clean, train_refs, items):\n    \"\"\"Training transcripts that become `clean` when one listed item is deleted from them. For a clean text of\n    KNOWN_MIN_WORDS words or more such a match cannot happen by chance: it is the same utterance.\"\"\"\n    if len(clean.split()) < KNOWN_MIN_WORDS:\n        return []\n    out = []\n    for t in train_refs:\n        if len(t) < len(clean):\n            continue\n        for d in items:\n            if d in t and d not in clean and host_clean(t, d) == clean:\n                out.append((t, d))\n                break\n    return out",
          "why": "A 5-word exact match cannot be chance: it is the same utterance. Short texts like जी recur with different fillers in different clips, so they are excluded.",
          "from": "Data observation; my own code.",
          "gone": "Route 1 disappears: 8 of the 10 known test rows came from it.",
          "change": "A lower minimum (e.g. 2 words) would match short replies such as जी जी to unrelated clips and fill them wrongly; not tested, expected harmful.",
          "alt": "Fuzzy matching (one or two words different) would catch near-repeats but could fill a row from a different utterance; not tested, expected risky. Hashing the audio files is the other exact route.",
          "say": "A training transcript that turns into the clean text by deleting one filler, for a sentence of five words or more, is the same utterance."
         },
         {
          "id": "h-pair",
          "t": "pair_original · _pair · drop_runs",
          "k": "func",
          "loc": "Training · Cell 5 = Inference · Cell 8 · pair_original()",
          "sum": "Two test rows = one utterance with different items deleted: rebuild the original, check both ways.",
          "what": "<code>_pair(ca, cb)</code>: ca lost item x, cb lost item y. It removes x's runs from cb (<code>drop_runs</code>, which also records where they stood) and y from ca; if what is left is identical, it puts x back into ca at the places cb shows. It accepts the result only if <code>host_clean(orig, x) == ca</code> and <code>host_clean(orig, y) == cb</code>. <code>pair_original</code> tries both directions.",
          "code": "def pair_original(ca, cb, items):\n    \"\"\"If two clean texts are the same utterance with DIFFERENT items deleted, each still shows what the other lost.\n    Returns (original, item missing from ca, item missing from cb) or None.\"\"\"\n    if ca == cb or min(len(ca.split()), len(cb.split())) < KNOWN_MIN_WORDS:\n        return None\n    p = _pair(ca, cb, items)\n    if p:\n        return p\n    q = _pair(cb, ca, items)\n    return (q[0], q[2], q[1]) if q else None\n...\n            orig = \" \".join(out)\n            if host_clean(orig, x) == ca and host_clean(orig, y) == cb:\n                return orig, x, y",
          "why": "The test file has two pairs of the same utterance with different items deleted (author run notes 'Twins'). Each copy still contains what the other lost, so the original is fully determined. The double check (both clean texts must come back) makes a wrong rebuild impossible to accept.",
          "from": "Data observation; my own code.",
          "gone": "2 known test rows would fall back to the models.",
          "change": "A minimum below 5 words would pair short replies from different clips (for example जी हम्म and जी हां) and invent originals. Dropping the double check would let such a wrong merge through. Not tested; with both checks the 2 pairs found pass the assert in inference cell 20.",
          "alt": "Leave twin rows to the models; each copy would then need its own item found by scoring.",
          "say": "Two test rows of the same sentence lost different fillers, so each one shows me what the other one lost."
         }
        ]
       },
       {
        "id": "h-deva",
        "t": "violations · is_cons · needs_cons",
        "k": "func",
        "loc": "Training · Cell 5 = Inference · Cell 8 · violations()",
        "sum": "Count places in a token that cannot occur in written Hindi: each one is where a letter was deleted.",
        "what": "<code>is_cons</code>: Devanagari consonants (U+0915–0939, U+0958–095F). <code>needs_cons</code>: vowel signs, virama and nukta, which must sit on a consonant. <code>is_deva_mark</code>: those plus candrabindu, anusvara, visarga. <code>violations(tok)</code> counts a mark at the start of the token, and a vowel sign / virama / nukta that does not follow a consonant (or a nukta).",
        "code": "def is_cons(ch):\n    return 0x0915 <= ord(ch) <= 0x0939 or 0x0958 <= ord(ch) <= 0x095F\n\ndef needs_cons(ch):\n    \"\"\"Vowel signs, the virama and the nukta sit on a consonant; nothing else can carry them.\"\"\"\n    o = ord(ch)\n    return o == 0x093C or 0x093E <= o <= 0x094D or 0x0962 <= o <= 0x0963\n\ndef is_deva_mark(ch):\n    return 0x0900 <= ord(ch) <= 0x0903 or needs_cons(ch)\n\ndef violations(tok):\n    \"\"\"Number of places in a token that cannot occur in written Hindi: a mark at the start, or a vowel sign, virama\n    or nukta that does not follow a consonant. Each one is a place where a letter was deleted.\"\"\"\n    n = 0\n    for i, ch in enumerate(tok):\n        if i == 0:\n            n += is_deva_mark(ch)\n        elif needs_cons(ch) and not (is_cons(tok[i - 1]) or ord(tok[i - 1]) == 0x093C):\n            n += 1\n    return n",
        "why": "A violation <b>proves</b> a single letter was deleted (only that leaves a bare vowel sign), and shows where. <code>restore_info</code> then tries only one-letter items and always repairs the row.",
        "from": "Devanagari script rules (Unicode block U+0900–097F); data observation. Beyond the course.",
        "gone": "Damaged words unknown to the training vocabulary could not be repaired.",
        "change": "Ignoring mid-word violations would miss words like करा ै only partly; not measured separately.",
        "alt": "A character-level language model or spell-checker trained on the 900 transcripts to spot odd words (Beyond the course; not tested). Unicode rules are exact for this kind of damage, so no model is needed.",
        "say": "In written Hindi a vowel sign must sit on a consonant. If it does not, a letter was deleted right there.",
        "c": [
         {
          "id": "h-sfix",
          "t": "structural_fix",
          "k": "func",
          "loc": "Training · Cell 5 = Inference · Cell 8 · structural_fix()",
          "sum": "Put the deleted letter back at every violation it can explain; return the token and the count.",
          "what": "Walks the token; at each place that needs a consonant but has none, inserts the deleted letter d (only if d is a consonant, or at the start if the mark does not need one). Returns the repaired token and how many repairs were made.",
          "code": "def structural_fix(tok, d):\n    \"\"\"Put the single letter d back at every violation it can explain. Returns (token, number repaired).\"\"\"\n    d_cons = is_cons(d)\n    out, fixed = [], 0\n    for i, ch in enumerate(tok):\n        if i == 0:\n            if is_deva_mark(ch) and (d_cons or not needs_cons(ch)):\n                out.append(d)\n                fixed += 1\n        elif needs_cons(ch) and not (is_cons(out[-1]) or ord(out[-1]) == 0x093C) and d_cons:\n            out.append(d)\n            fixed += 1\n        out.append(ch)\n    return \"\".join(out), fixed",
          "why": "The dictionary cannot know every word. Structure alone tells where the letter goes, e.g. ै → है when ह was deleted.",
          "from": "Devanagari script rules; my own code (Beyond the course).",
          "gone": "Words missing from the training vocabulary would stay broken.",
          "change": "Each structural repair is credited <code>STRUCT_GAIN = 8.0</code> in restore_info; a lower credit would let a weak dictionary form win instead. Not tuned.",
          "alt": "Repair only from the dictionary of training words (the restorer's maps) and leave unknown words broken; or let Whisper score the repaired forms like candidates. Neither tested.",
          "say": "If the dictionary does not know a broken word, I put the deleted letter where the grammar of the script says it must be."
         }
        ]
       },
       {
        "id": "h-tr",
        "t": "TextRestorer (text-only repair)",
        "k": "func",
        "loc": "Training · Cell 5 = Inference · Cell 8 · class TextRestorer",
        "sum": "Rebuilds words that lost a single letter from a dictionary of training words; holds empty_guess.",
        "what": "When the deleted item is one letter, every word that contained it lost it. TextRestorer maps each damaged form back to the training words that produce it, picks the most frequent one if it is more likely, and falls back to <code>structural_fix</code> for unknown words. It also stores <code>empty_guess</code>, the most common filler-only transcript start (हम्म), for empty rows.",
        "code": "class TextRestorer:\n    \"\"\"Text-only repair. When the deleted item is a single letter, every word lost that letter; the words are rebuilt\n    from a dictionary of training words, and a word the dictionary does not know is repaired by structure (a vowel\n    sign with no consonant to sit on shows where the letter was). Also holds the most common filler for rows that\n    became empty.\"\"\"\n\n    STRUCT_GAIN = 8.0          # log-gain credited for each structurally certain repair\n\n    def __init__(self, originals, items, alpha=0.05):",
        "why": "Damaged rows cost 0.318 per clip when copied; the repair needs no audio and brings them to 0.126 on fold 0. The audio models then only have to place the letter item itself.",
        "from": "My own code (a unigram language model with add-α smoothing; smoothing as a general idea is in the course tokenizer lectures, lecture-2 p41–43 unigram LM). Beyond the course as a repair method.",
        "gone": "Damaged rows stay broken (fold 0: 0.126 → 0.318) and probe would score candidates on broken text.",
        "change": "Built from training-fold transcripts in validation (<code>restorer_val</code>, cell 14) and from all 900 transcripts at inference (cell 17).",
        "alt": "Letting Whisper repair words by scoring every repaired variant; the dictionary is exact and free.",
        "say": "If a single letter like ह was deleted, every word lost it. I rebuild the words from a dictionary of training words, and use the rules of the script when the dictionary does not know the word.",
        "ask": [
         [
          "How does it know which letter was deleted?",
          "It tries every single-word item that is not in the clean text and keeps the one whose repairs gain the most log-probability. A bare vowel sign proves it was a single letter."
         ]
        ],
        "c": [
         {
          "id": "h-tr-init",
          "t": "__init__: vocab, maps, empty_guess",
          "k": "step",
          "loc": "Training · Cell 5 = Inference · Cell 8 · TextRestorer.__init__",
          "sum": "Word counts; for each single-word item a map damaged form → originals; the commonest filler.",
          "what": "<code>vocab</code> counts training words. For each item without a space, <code>maps[d]</code> maps <code>w.replace(d, \"\")</code> → the training words w that become it, with counts. <code>empty_guess</code> is the most common first token among filler-only training transcripts.",
          "code": "    def __init__(self, originals, items, alpha=0.05):\n        self.vocab = Counter(w for t in originals for w in t.split())\n        self.n = sum(self.vocab.values())\n        self.alpha = alpha\n        self.maps = {}\n        for d in items:\n            if \" \" in d:\n                continue\n            m = defaultdict(Counter)\n            for w, c in self.vocab.items():\n                if d in w:\n                    m[w.replace(d, \"\")][w] += c\n            self.maps[d] = m\n        pure = Counter()\n        for t in originals:\n            toks = [strip_punct(x) for x in t.split()]\n            if toks and all(any(x in d.split() for d in items) for x in toks):\n                pure[toks[0]] += 1\n        self.empty_guess = pure.most_common(1)[0][0]",
          "why": "Deleting d from every known word, once, turns repair into a dictionary lookup.",
          "gone": "No dictionary: damaged words could be repaired only by structure (<code>structural_fix</code>), and empty rows would lose their default guess.",
          "change": "A larger smoothing α makes unseen words less unlikely, so fewer dictionary repairs win; α = 0.05 was not tuned.",
          "alt": "A bigger word list from outside: not allowed (rule 3, no external data). Character n-grams instead of whole words: not tested.",
          "num": "empty_guess = हम्म (printed in inference cell 17).",
          "say": "The constructor counts training words and builds, for each filler, a map from the damaged form back to the real words."
         },
         {
          "id": "h-tr-lp",
          "t": "lp · best_form",
          "k": "step",
          "loc": "Training · Cell 5 = Inference · Cell 8 · TextRestorer.lp(), best_form()",
          "sum": "Smoothed word log-probability; replace a token by its likeliest original only if that gains.",
          "what": "<code>lp(w) = log((count(w) + α) / (n + α·(V + 1)))</code> with α = 0.05 (add-α smoothing, so unseen words get a small probability). <code>best_form(tok, d)</code> takes the most frequent original of the damaged form and keeps it only if its lp is higher than the token's own.",
          "code": "    def lp(self, w):\n        return math.log((self.vocab.get(w, 0) + self.alpha) / (self.n + self.alpha * (len(self.vocab) + 1)))\n\n    def best_form(self, tok, d):\n        cands = self.maps[d].get(tok)\n        if not cands:\n            return tok, 0.0\n        w, _ = cands.most_common(1)[0]\n        gain = self.lp(w) - self.lp(tok)\n        return (w, gain) if gain > 0 else (tok, 0.0)",
          "why": "A real word that happens to equal a damaged form (it exists in the vocabulary) should stay unless the repaired form is clearly more common.",
          "gone": "Every damaged form would be replaced by its commonest original, even when the token is a real word.",
          "change": "A larger α flattens the counts, so rare originals win more often; not tuned.",
          "alt": "Kneser-Ney smoothing or a character language model (Beyond the course; not tested).",
          "say": "Each word gets a smoothed log-probability from training counts; I replace a word only if the repaired form is more likely."
         },
         {
          "id": "h-tr-restore",
          "t": "restore_info (min_gain 8)",
          "k": "step",
          "loc": "Training · Cell 5 = Inference · Cell 8 · TextRestorer.restore_info()",
          "sum": "Try each possible deleted single-word item; keep the repair with the largest total gain ≥ 8.",
          "what": "For each item d of the maps that is not in the clean text (and only one-letter items if a violation exists), repair every token (dictionary, then <code>structural_fix</code> worth <code>STRUCT_GAIN = 8</code> per repair) and add the gains. The best d wins. A row with a violation is always rebuilt; otherwise the total gain must reach <code>min_gain = 8.0</code>. Returns (text, item) or (clean, None).",
          "code": "    def restore_info(self, clean, min_gain=8.0):\n...\n        n_viol = sum(violations(t) for t in clean.split())\n        best = (0.0, clean, None)\n        for d in self.maps:\n            if d in clean:                 # the deleted item cannot still be present\n                continue\n            if n_viol and len(d) > 1:      # only a single letter leaves such a trace\n                continue\n            out, gain, changed = [], 0.0, 0\n            for t in clean.split():\n                w, g = self.best_form(t, d)\n                if len(d) == 1 and violations(w):\n                    w2, k = structural_fix(t, d)\n                    if k:\n                        w, g = w2, self.STRUCT_GAIN * k\n                out.append(w)\n                gain += g\n                changed += w != t\n            if changed and gain > best[0]:\n                best = (gain, \" \".join(out), d)\n        if n_viol and best[2] is not None:\n            return best[1], best[2]\n        return (best[1], best[2]) if best[0] >= min_gain else (clean, None)",
          "why": "A gain of 8 nats means the repaired words are together about e<sup>8</sup> ≈ 3,000 times more likely, so ordinary rows are not 'repaired' by accident.",
          "gone": "Damaged rows keep broken words: fold 0 damaged rows 0.318 instead of 0.126 (training cell 14).",
          "change": "A lower min_gain repairs more rows that were not damaged; a higher one misses repairs that have no structural violation. 8 was not tuned.",
          "alt": "Let the Whisper models score the repaired variants like candidates (not tested).",
          "num": "Fold 0, damaged rows: 0.318 copied → 0.126 repaired (cell 14). In the inference run: <code>करवा री ै</code> → <code>करवा रही है</code>.",
          "say": "restore_info tries each possible deleted letter, repairs every word, and keeps the letter that explains the text best. A row with an impossible word is always repaired."
         }
        ]
       },
       {
        "id": "h-pd",
        "t": "probe_decide (one model)",
        "k": "func",
        "loc": "Training · Cell 5 = Inference · Cell 8 · probe_decide()",
        "sum": "Turn one model's scored candidates into text: best insertion, extra copies if clearly better.",
        "what": "Takes the best-scoring (item, gap). Rows of ≤ 8 words always insert it; longer rows only if its score beats S0 (the unchanged text) by more than <code>tau_long</code>. Then extra copies from <code>cand2</code> replace it if they gain more than <code>tau2</code>. Rows with no candidates keep the (repaired) base text.",
        "code": "def probe_decide(rec, tau_long=0.0, tau2=5.0, short_words=8):\n...\n    base = rec.get(\"base\", rec[\"clean\"])\n    if not rec.get(\"cand\"):\n        return base\n    words = base.split()\n    x, g, s = max(rec[\"cand\"], key=lambda c: c[2])\n    if len(words) > short_words and s - rec[\"S0\"] <= tau_long:\n        return base\n    best_text, best_s = insert_at(words, x, [g]), s\n    for x2, gs, s2 in rec.get(\"cand2\", []):\n        if s2 - best_s > tau2:\n            best_text, best_s = insert_at(words, x2, gs), s2\n    return best_text",
        "why": "Every row lost at least one item, so on a short row, leaving it out always costs one word, and a wrong item at the right place also costs one word (a substitution): inserting is never worse there. On long rows the gap is harder to find, so the model must prefer the insertion.",
        "from": "My own decision rule, chosen on 418 held-out rows over five folds (author run notes). Beyond the course.",
        "gone": "No way to turn scores into text for one model; also the fallback of ensemble_decide.",
        "change": "Fold-0 ablation, large-v3, 84 rows (cell 23): insert only if it beats the unchanged text 0.1096; rule used 0.1158; always insert 0.1202; no extra copies 0.1191; extra copies when gain > 1: 0.1162.",
        "alt": "Score per token (length-normalised) or fit a small classifier on (gain, row length) to decide when to insert: not tested (Beyond the course). The stricter rule 'insert only if it beats the unchanged text' was tested: 0.1096 against 0.1158 on fold 0 (training cell 23), but on 418 rows over five folds 'short rows always insert' was best (author notes, cell 23).",
        "warn": "On fold 0 alone 'insert only if it beats the unchanged text' was better (0.1096 vs 0.1158). That is about half a row on 84 rows; the rule was chosen on 418 rows over five folds.",
        "say": "For one model: short rows always take the best insertion, long rows only if the model prefers it to the unchanged text, and extra copies only if they clearly score higher.",
        "c": [
         {
          "id": "h-pd-short",
          "t": "short_words 8 · tau_long 0",
          "k": "config",
          "loc": "Training · Cell 5 = Inference · Cell 8 · probe_decide() arguments",
          "sum": "Rows of ≤ 8 clean words always insert; longer rows need a gain above 0.",
          "what": "<code>short_words = 8</code> and <code>tau_long = 0.0</code> in the signature. The 8-word cut is on the clean (or repaired) text; it matches the cut in <code>probe</code> where short rows try every gap.",
          "code": "def probe_decide(rec, tau_long=0.0, tau2=5.0, short_words=8):\n    if len(words) > short_words and s - rec[\"S0\"] <= tau_long:\n        return base",
          "why": "On short rows the gap is easy to find and a missing item always costs a word.",
          "gone": "With <code>short_words=0</code> every row needs a positive gain: fold 0 0.1096 (better on that fold), but worse over the five folds.",
          "change": "Measured on fold 0 (large-v3): short_words 0 → 0.1096; 8 (used) → 0.1158; always insert (tau_long −1e9) → 0.1202.",
          "alt": "A cut at 4 or 12 words, or a cut by the number of gaps: not tested. 8 matches the probe's 'try every gap' cut."
         },
         {
          "id": "h-pd-tau2",
          "t": "tau2 = 5: extra copies",
          "k": "config",
          "loc": "Training · Cell 5 = Inference · Cell 8 · probe_decide() arguments",
          "sum": "Two or three copies replace one only if they raise the score by more than 5 nats.",
          "what": "<code>cand2</code> holds the best item at two or three copies, or at the best gap plus one other. A variant replaces the current answer only if it beats it by more than <code>tau2</code>.",
          "code": "    for x2, gs, s2 in rec.get(\"cand2\", []):\n        if s2 - best_s > tau2:\n            best_text, best_s = insert_at(words, x2, gs), s2",
          "why": "The rule deletes every copy, so some rows lost several copies (13% side by side, 8% at separate gaps in simulation). A high threshold stops spurious extra copies.",
          "gone": "No extra copies: 0.1191 on fold 0 against 0.1158 (cell 23).",
          "change": "tau2 = 1: 0.1162; tau2 = 5 (used): 0.1158; no copies (1e9): 0.1191.",
          "alt": "Score extra copies for every candidate, not only the best one: not tested (more time)."
         }
        ]
       },
       {
        "id": "h-ed",
        "t": "ensemble_decide (models added)",
        "k": "func",
        "loc": "Training · Cell 5 = Inference · Cell 8 · ensemble_decide()",
        "sum": "Add each candidate's gain s − S0 across models that all scored it; take the best (always if ≤ 8 words).",
        "what": "For every (item, gap), adds <code>s − S0</code> over the models. Only candidates scored by <b>every</b> model are compared (on long rows each model shortlists its own gaps). If none is common, falls back to <code>probe_decide</code> of the first model. Short rows always insert the best; longer rows only if the summed gain is above 0.",
        "code": "def ensemble_decide(recs, tau_long=0.0, short_words=8):\n    \"\"\"Several models scored the same row. Add each candidate's gain over the unchanged text across the models that\n    all scored it, and take the best one (always for short rows, only if the summed gain is positive otherwise).\"\"\"\n    base = recs[0].get(\"base\", recs[0][\"clean\"])\n    words = base.split()\n    tot, seen = defaultdict(float), defaultdict(int)\n    for r in recs:\n        for x, g, s in r.get(\"cand\", []):\n            tot[(x, g)] += s - r[\"S0\"]\n            seen[(x, g)] += 1\n    full = {c: v for c, v in tot.items() if seen[c] == len(recs)}\n    if not full:\n        return probe_decide(recs[0], tau_long=tau_long, short_words=short_words)\n    (x, g), v = max(full.items(), key=lambda kv: kv[1])\n    if len(words) > short_words and v <= tau_long * len(recs):\n        return base\n    return insert_at(words, x, [g])",
        "why": "Adding log-probability gains = multiplying the models' probability ratios: a candidate wins when the models jointly prefer it. Subtracting each model's own S0 makes their scales comparable.",
        "from": "My own rule (product-of-experts style score combination). Beyond the course.",
        "gone": "Each model alone: 0.113 to 0.123 on fold 0's 84 rows; three added: 0.0977 (cell 23).",
        "change": "Five-fold: three models 0.179, six models (both seeds) 0.174; the best single model about 0.18.",
        "alt": "Majority vote of the models' choices; averaging probabilities. Not tested.",
        "warn": "It uses only <code>cand</code>, not <code>cand2</code>: the ensemble never adds extra copies of a filler, so the hand-in restores one copy per row.",
        "say": "Each model gives every candidate a gain over the unchanged text. I add the gains of the three models and take the best, so a candidate wins when the models agree.",
        "ask": [
         [
          "Why add log-probability gains?",
          "Adding logs is multiplying probability ratios. The candidate that all models jointly prefer wins, and each model's own baseline S0 is removed first."
         ]
        ],
        "c": [
         {
          "id": "h-ed-full",
          "t": "Only candidates every model scored",
          "k": "check",
          "loc": "Training · Cell 5 = Inference · Cell 8 · ensemble_decide()",
          "sum": "seen[c] == len(recs): a candidate missing from one model's shortlist cannot win.",
          "what": "On rows longer than 8 words each model proposes its own 4 + 2 gaps, so the sets can differ. Only the common ones are summed; with none in common the first model decides alone.",
          "code": "    full = {c: v for c, v in tot.items() if seen[c] == len(recs)}\n    if not full:\n        return probe_decide(recs[0], tau_long=tau_long, short_words=short_words)",
          "why": "A sum over two models cannot be compared fairly with a sum over three.",
          "gone": "A candidate that only some models scored would be compared on a sum over fewer models against sums over three; the comparison would be unfair (not measured).",
          "change": "Filling missing scores with a gain of 0, or averaging instead of summing: not tested.",
          "alt": "Score the union of all models' shortlists with every model (one more pass per model; not done).",
          "say": "I only compare candidates that all three models scored, so every sum has the same number of terms."
         }
        ]
       },
       {
        "id": "h-pp",
        "t": "panel_pick (empty rows)",
        "k": "func",
        "loc": "Training · Cell 5 = Inference · Cell 8 · panel_pick()",
        "sum": "Empty clean text: best filler-only text = mean model score + log prior from training counts.",
        "what": "Among the panel texts that are one item repeated (<code>is_item_run</code>), picks the one with the best mean score over the models plus <code>log((count + 0.5) / (total + 0.5 × len(texts)))</code>, the add-0.5 smoothed frequency of that text among filler-only training transcripts.",
        "code": "def panel_pick(score_lists, texts, prior, items, prior_weight=1.0):\n    \"\"\"Rows whose clean text is empty: pick the filler-only transcript (one item repeated) with the best mean score\n    plus a prior from how often each such transcript occurs in the training transcripts.\"\"\"\n    tot = sum(prior.values())\n    idx = [i for i, t in enumerate(texts) if is_item_run(t.split(), items)]\n    mean = [sum(s[i] for s in score_lists) / len(score_lists) for i in range(len(texts))]\n    j = max(idx, key=lambda i: mean[i] + prior_weight * math.log((prior.get(texts[i], 0) + 0.5) / (tot + 0.5 * len(texts))))\n    return texts[j]",
        "why": "An empty clean text means the clip was only the deleted item, repeated, so only item runs can be right. The spelling of a lone filler is mostly the transcriber's habit, which the prior carries.",
        "from": "My own rule (score + log prior, like a Bayes posterior). Beyond the course.",
        "gone": "Empty rows would fall back to <code>empty_guess</code> (हम्म): fold 0, 16 empty rows: 0.792 against 0.762 with the panel (cell 25).",
        "change": "prior_weight 1.0 was not tuned. In the five-fold runs the count of words is right in 62 to 68 of 86 empty rows, but the filler itself in only 28 to 36 (author run notes).",
        "alt": "Always हम्म: 0.792 on fold 0 (training cell 25), 0.764 five-fold. A nearest-neighbour vote over audio embeddings: 0.83 to 1.28 per row on the 86 filler-only training clips, worse. An audio classifier for the filler: no signal (best 0.403 against a majority of 0.382 on 76 clips). All from author run notes.",
        "say": "For an empty row, every filler-only text is scored by the models, I add a bonus for texts that are common in training, and take the best.",
        "c": [
         {
          "id": "h-pp-prior",
          "t": "Frequency prior, add-0.5",
          "k": "config",
          "loc": "Training · Cell 5 = Inference · Cell 8 · panel_pick() · prior",
          "sum": "log((count + 0.5) / (total + 0.5 × |panel|)) from filler-only training transcripts.",
          "what": "<code>prior</code> is a Counter of filler-only training transcripts that are item runs (built in training cell 25 from the training folds, in inference cell 17 from all 900). Add-0.5 smoothing gives unseen texts a small, non-zero probability.",
          "code": "    j = max(idx, key=lambda i: mean[i] + prior_weight * math.log((prior.get(texts[i], 0) + 0.5) / (tot + 0.5 * len(texts))))",
          "why": "The audio tells how many hums; the prior tells how this dataset usually spells them.",
          "gone": "Pure audio choice; the spelling would follow the model only (not measured separately).",
          "change": "prior_weight 0 → audio only; large → always the most common text (0.792 on fold 0).",
          "alt": "No smoothing, or a prior from neighbouring clips: the 10 nearest clips' fillers were right 19 to 24% of the time against 18% for the global frequency, so no signal (author run notes)."
         }
        ]
       }
      ]
     },
     {
      "id": "t-c7",
      "t": "4 · Cell 7 · Data loading",
      "k": "stage",
      "loc": "Training · Cell 7 (= Inference · Cell 14)",
      "sum": "Finds the competition folder by glob; reads train, test and the 29 listed items; normalises text.",
      "what": "Finds the folder that holds both <code>train.csv</code> and <code>unique_disfluencies.csv</code> under <code>/kaggle/input</code>, maps every clip id to its .wav path, reads the three CSV files, and stores <code>r[\"ref\"]</code> (verbatim train transcript) and <code>r[\"clean\"]</code> (clean test transcript), both passed through <code>norm</code>.",
      "code": "hits = sorted(os.path.dirname(p) for p in glob.glob(\"/kaggle/input/**/train.csv\", recursive=True))\nDATA_DIR = [h for h in hits if os.path.exists(os.path.join(h, \"unique_disfluencies.csv\"))][0]\nAUDIO_PATH = {os.path.basename(p)[:-4]: p for p in glob.glob(os.path.join(DATA_DIR, \"**\", \"*.wav\"), recursive=True)}\ntrain_rows = read_csv(os.path.join(DATA_DIR, \"train.csv\"))\ntest_rows = read_csv(os.path.join(DATA_DIR, \"test.csv\"))\nITEMS = [norm(r[\"disfluency\"]) for r in read_csv(os.path.join(DATA_DIR, \"unique_disfluencies.csv\"))]\nfor r in train_rows:\n    r[\"ref\"] = norm(r[\"transcript\"])\nfor r in test_rows:\n    r[\"clean\"] = norm(r[\"transcript\"])\nprint(\"data folder:\", DATA_DIR)\nprint(\"train rows\", len(train_rows), \"| test rows\", len(test_rows), \"| listed items\", len(ITEMS), \"| audio files\", len(AUDIO_PATH))",
      "why": "No hard-coded path: Kaggle mounts competition data under different folders over time, and the evaluators must be able to run it top to bottom (evaluation condition 1).",
      "from": "Competition data layout (author run notes 'Data'). Plain Python instead of 🤗 Datasets; the course loads audio with <code>load_dataset</code> + <code>cast_column(Audio(16000))</code> (week-7 notebook).",
      "gone": "Nothing else can run.",
      "change": "A hard-coded path (<code>/kaggle/input/competitions/disfluency-restoration</code>, as printed) would work today but break if the mount changes.",
      "alt": "🤗 <code>datasets.load_dataset(\"audiofolder\")</code>; unnecessary for 1,000 local WAV files.",
      "num": "Printed: data folder /kaggle/input/competitions/disfluency-restoration; train rows 900 | test rows 100 | listed items 29 | audio files 1000.",
      "say": "Cell 7 finds the files with a glob and prints 900 training rows, 100 test rows, 29 listed fillers and 1,000 audio files.",
      "ask": [
       [
        "What is in train.csv and test.csv?",
        "train.csv has id and the verbatim transcript; test.csv has id and the clean transcript. The clean side of the training pairs does not exist; I build it in cell 11."
       ]
      ]
     },
     {
      "id": "t-c8",
      "t": "5 · Cell 8 · Exploration",
      "k": "stage",
      "loc": "Training · Cell 8 (+ markdown cell 9)",
      "sum": "Audio format and lengths, transcript lengths, repeats, item frequencies, empty test rows.",
      "what": "Reads every clip's header with soundfile (rate, channels, length), counts words per transcript, distinct transcripts, how many training rows contain each listed item as whole tokens, and the empty clean test texts. Markdown cell 9 draws the conclusions: every clip fits one Whisper window; a fifth of the rows are short backchannels; with per-clip WER the short clips matter most.",
      "code": "import soundfile as sf\nsecs, rates = {}, Counter()\nfor i, p in AUDIO_PATH.items():\n    info = sf.info(p)\n    secs[i] = info.frames / info.samplerate\n    rates[(info.samplerate, info.channels)] += 1\ntr_s = sorted(secs[r[\"id\"]] for r in train_rows)\nte_s = sorted(secs[r[\"id\"]] for r in test_rows)\nprint(\"sample rate and channels:\", dict(rates))\n...\nwords = sorted(len(r[\"ref\"].split()) for r in train_rows)\n...\nprint(\"distinct train transcripts:\", len({r[\"ref\"] for r in train_rows}), \"of\", len(train_rows))\nocc = Counter()\nfor r in train_rows:\n    for d in token_candidates(r[\"ref\"], ITEMS):\n        occ[d] += 1\n...\nprint(\"empty test transcripts:\", sum(1 for r in test_rows if not r[\"clean\"]), \"of\", len(test_rows))",
      "why": "Each printed line answers a design question: resampling, chunking, fold grouping, the empty-row prior.",
      "from": "Data observation. Checking sampling rate and length before feature extraction is course practice (week-7 notebook prints the sampling rate, cell 27).",
      "gone": "The design choices below would have no evidence on screen.",
      "change": "Exploration only: removing or changing it changes no prediction. Its numbers set later choices: every clip is at most 15 s, so one 30-second Whisper window is enough (no chunking); every clip is 44.1 kHz, so load16k must resample.",
      "alt": "Plots (histograms of clip length and of words per row) or pandas <code>describe()</code>; the printed summary was enough for the decisions.",
      "num": "Item counts (rows): हम्म 180, उम्म 113, हां 111, अह 108, ह 98, हूं हूं 70, ओ 67, उह 64 … अन्न 1. Empty test transcripts: 10 of 100.",
      "say": "Exploration answers design questions: the audio is 44.1 kHz so I resample; clips are at most 15 seconds so no chunking; many rows are short; some transcripts repeat, so folds must be grouped.",
      "ask": [
       [
        "Why do short clips matter so much?",
        "WER is averaged per clip. A missing word in a 2-word clip costs 0.5, in a 60-word clip only 0.017."
       ]
      ],
      "c": [
       {
        "id": "t-c8-audio",
        "t": "44.1 kHz mono, 1 to 15 s clips",
        "k": "data",
        "loc": "Training · Cell 8 output",
        "sum": "All 1,000 clips mono at 44.1 kHz; 2.71 h; train 1.1 to 15.0 s (median 11.7), test 1.0 to 15.0 s.",
        "what": "Printed: sample rate and channels {(44100, 1): 1000}; total audio 2.71 hours; train clip seconds min 1.1, median 11.7, max 15.0; test min 1.0, median 12.5, max 15.0.",
        "why": "Whisper's feature extractor expects 16 kHz, so <code>load16k</code> resamples. Every clip is shorter than Whisper's 30-second window, so there is no chunking and one encoder pass per clip.",
        "from": "Data observation; Whisper input format (16 kHz, 30 s window). Course: resampling to 16 kHz with <code>cast_column(Audio(16000))</code> in weeks 5–7 notebooks.",
        "num": "Encoder input: log-mel padded to 30 s = 3,000 frames; output 1,500 positions."
       },
       {
        "id": "t-c8-words",
        "t": "205 rows of ≤ 4 words",
        "k": "data",
        "loc": "Training · Cell 8 output",
        "sum": "Transcripts have 1 to 66 words (median 22); 205 of 900 rows have at most 4 words.",
        "what": "Printed: train transcript words min 1, median 22, max 66; rows of at most 4 words: 205.",
        "why": "These short backchannels (जी, हां, हम्म जी) dominate a per-clip average. It is why the decision rule treats short rows differently and why validation reports a 'short row' group.",
        "from": "Data observation."
       },
       {
        "id": "t-c8-distinct",
        "t": "801 distinct transcripts of 900",
        "k": "data",
        "loc": "Training · Cell 8 output",
        "sum": "Some utterances repeat across clips, so validation folds must keep copies together.",
        "what": "Printed: distinct train transcripts: 801 of 900. author run notes also found 41 pairs of byte-identical audio files (29 train-train pairs with the same transcript, 9 test-train).",
        "why": "If one copy trained and the other was held out, the model would already know the answer and the held-out score would be too optimistic. Cell 14 groups long transcripts by text.",
        "from": "Data observation."
       }
      ]
     },
     {
      "id": "t-c11",
      "t": "6 · Cell 11 · The cleaning rule",
      "k": "stage",
      "loc": "Training · Cell 11 (+ markdown cells 10, 12)",
      "sum": "Finds the cleaning rule in the test file, defines simulate(), checks the simulated rows match the test rows.",
      "what": "Two checks on the clean test texts, then the simulation. (1) Rows with damaged words (a token starting with a vowel sign). (2) How many clean test texts are reproduced exactly by deleting one item from a training transcript. Then <code>simulate</code> applies the rule to every training transcript with a fixed seed and compares the shares of empty and damaged rows with the test file. Markdown cell 12 draws two consequences: the deleted item is never still present, and damaged words can be rebuilt from text.",
      "code": "train_refs = [r[\"ref\"] for r in train_rows]\ndamaged = [r for r in test_rows if broken_tokens(r[\"clean\"])]\nprint(\"clean test rows with damaged words:\", len(damaged), \"| example:\", damaged[0][\"clean\"][:70] if damaged else \"\")\nhit = 0\nfor r in test_rows:\n    if any(d in t and host_clean(t, d) == r[\"clean\"] for t in train_refs for d in ITEMS):\n        hit += 1\nprint(\"clean test rows reproduced exactly from a train transcript by deleting one item:\", hit, \"of\", len(test_rows))\n\n\ndef simulate(ref, rng):\n    \"\"\"One simulated (deleted item, clean text) pair for a training transcript.\"\"\"\n    cands = token_candidates(ref, ITEMS)\n    if not cands:\n        return None, ref\n    d = rng.choice(cands)\n    return d, host_clean(ref, d)\n\n\nrng = random.Random(SEED)\nsim = [simulate(r[\"ref\"], rng) for r in train_rows]\nprint(\"simulated on train: empty clean text %.3f | damaged words %.3f   (test: %.3f and %.3f)\" % (\n    sum(1 for d, c_ in sim if not c_) / len(sim), sum(1 for d, c_ in sim if c_ and broken_tokens(c_)) / len(sim),\n    sum(1 for r in test_rows if not r[\"clean\"]) / len(test_rows), len(damaged) / len(test_rows)))",
      "why": "train.csv has only the verbatim side. To train and validate on the real task, the clean side must be made exactly the way the organisers made it. This cell is the key discovery of the project.",
      "from": "Data observation (my own analysis; author run notes). Beyond the course.",
      "gone": "Validation would use a guessed cleaning (for example 'remove all fillers'), which does not match the test file: 22 of 100 clean test texts still contain a listed filler.",
      "change": "A different seed for <code>simulate</code> changes which item is deleted in rows that hold several; the shares stay close to the test file's (not re-run with other seeds).",
      "alt": "Removing every listed filler from the transcript (the 'normal' cleaning) was the first idea; the test file rules it out.",
      "num": "Printed: 7 damaged test rows (example 'तो करा ै कि मेडम ... ो पाएगा'); 30 of 100 reproduced exactly; simulated on train: empty 0.092, damaged 0.071 (test: 0.100 and 0.070).",
      "say": "Before building a model I asked how the clean text was made. Broken words like ै, and 30 exact matches with training transcripts, show the rule: one filler deleted everywhere as plain text. My simulated rows match the test file.",
      "ask": [
       [
        "How did you build training inputs if train.csv has only the verbatim text?",
        "By simulating the rule: pick one listed item present in the transcript as a whole token and delete every copy as a substring. The simulated shares (9.2% empty, 7.1% damaged) match the test file (10%, 7%)."
       ],
       [
        "Why is the deleted item never in the clean text?",
        "Because replace deletes every occurrence. So any listed item still visible cannot be the deleted one, which removes most of the 29 items for a row."
       ]
      ],
      "c": [
       {
        "id": "t-c11-evid",
        "t": "Evidence: 7 damaged, 30 exact",
        "k": "result",
        "loc": "Training · Cell 11 output",
        "sum": "7 test rows have broken words; 30 of 100 clean test texts = a training transcript minus one item.",
        "what": "Example of damage from the run: <code>करा ै</code>, <code>ो पाएगा</code>, <code>री ै</code>: the item ह was deleted as a substring, so है → ै, हो → ो, रही → री. The 30 exact reproductions show the same rule directly.",
        "from": "Training cell 11 output (run log).",
        "say": "Seven test rows have broken words, and thirty clean test texts are exactly a training transcript with one filler deleted."
       },
       {
        "id": "t-c11-sim",
        "t": "simulate(ref, rng)",
        "k": "func",
        "loc": "Training · Cell 11 · simulate()",
        "sum": "Pick one item present as whole tokens; delete it everywhere; return (item, clean text).",
        "what": "<code>token_candidates</code> lists the items present as whole tokens; <code>rng.choice</code> picks one; <code>host_clean</code> deletes every copy. A transcript with no listed item returns (None, ref).",
        "code": "def simulate(ref, rng):\n    \"\"\"One simulated (deleted item, clean text) pair for a training transcript.\"\"\"\n    cands = token_candidates(ref, ITEMS)\n    if not cands:\n        return None, ref\n    d = rng.choice(cands)\n    return d, host_clean(ref, d)",
        "why": "It turns every training transcript into a (clean, verbatim) pair made the organisers' way, so validation measures the real task.",
        "from": "My own code, from the data observation.",
        "gone": "No held-out task to validate on.",
        "change": "Deleting only one copy would not match how the clean text was made (<code>host_clean</code> deletes every copy, the rule behind the 30 exact reproductions of cell 11). Choosing the item with frequency weights instead of uniformly would change the mix of simulated rows; not tested, because the uniform choice already matches the test shares (empty 9.2% vs 10.0%, damaged 7.1% vs 7.0%).",
        "alt": "Several simulated deletions per transcript (one per item present) would give more validation rows; not done, one per row keeps the held-out set shaped like the test file.",
        "num": "Held-out rows use <code>random.Random(1000 + VAL_FOLD)</code> (cell 14), so every run gets the same deletions; the shares check here uses <code>Random(SEED)</code>.",
        "say": "simulate picks one filler that is in the transcript and deletes every copy, like the organisers did."
       },
       {
        "id": "t-c11-match",
        "t": "Simulated shares match test",
        "k": "check",
        "loc": "Training · Cell 11 output",
        "sum": "Simulated: 9.2% empty, 7.1% damaged. Test file: 10.0% and 7.0%.",
        "what": "The share of rows that become empty and of rows with damaged words, under the simulated rule, is compared with the same shares in the real clean test texts.",
        "why": "If the shares match, the simulated held-out task looks like the real test task, so held-out scores predict test scores. A later classifier also could not tell real test rows from simulated ones (text AUC 0.516, author run notes).",
        "from": "Training cell 11 output; author run notes (train-versus-test check).",
        "gone": "A simulation that does not look like the test file (for example one copy deleted) could go unnoticed, and held-out scores would no longer predict the board.",
        "change": "If the shares had disagreed, the simulation rule would have had to change before any model was trained.",
        "alt": "Compare more statistics (words per row, which items vanish). A real-vs-simulated text classifier was also tried: AUC 0.516, which is chance (author run notes).",
        "say": "The simulation produces the same share of empty and broken rows as the real test file, so validating on it validates the real task."
       }
      ]
     },
     {
      "id": "t-md-val",
      "t": "Md 13 · §5 Validation strategy",
      "k": "stage",
      "loc": "Training · Cell 13 (markdown)",
      "sum": "5 grouped folds, fold 0 held out, deletion simulated with the rule, per-clip WER as on the board.",
      "what": "<ul><li>5 folds over the training clips; clips with the same long transcript stay in the same fold.</li><li>Fold 0 is held out: models train on the other four folds and are scored on fold 0 only.</li><li>Each held-out clip gets a clean text simulated with the rule, so the validation task is the test task.</li><li>The metric is per-clip WER averaged over clips, as on the competition page.</li><li>The final models are trained on all 900 clips and have no held-out score of their own.</li></ul>",
      "why": "A clean, leak-free estimate of the test score, using the same metric and the same kind of input.",
      "from": "Course: train / validation / test splits (speech notes <code>notes/speech/speech-part-1.md</code>, pattern classification). Grouped folds are Beyond the course.",
      "gone": "No honest score; choices would be made on the public leaderboard (which is exactly the mistake that cost 0.025 on private with the spelling rule).",
      "change": "All five folds were run separately for the final recipe (0.179 three models, 0.174 six models on 894 clips).",
      "alt": "A random split (leaks repeated utterances); the public leaderboard (70 clips, noisy).",
      "say": "Five folds, grouped so repeated sentences never straddle training and validation. On held-out clips I simulate the deletion, so validation is the real task, and I use the same per-clip WER.",
      "ask": [
       [
        "Why not just use the public leaderboard?",
        "It has only 70 clips; one clip moves it by 0.014. Five-fold validation on 894 clips is far steadier, and the board correlated weakly with private for everyone (Spearman 0.47)."
       ]
      ]
     },
     {
      "id": "t-c14",
      "t": "7 · Cell 14 · Folds and baselines",
      "k": "stage",
      "loc": "Training · Cell 14 (+ markdown cell 15)",
      "sum": "Grouped 5-fold split (719 / 181), simulated held-out task, and two audio-free baselines.",
      "what": "Builds the folds, then the held-out task: a <code>TextRestorer</code> from the training folds only, and a simulated deletion for every held-out row. Defines <code>group_of</code> (four kinds of row), <code>text_only</code> and <code>report</code>, then prints two baselines that use no audio.",
      "code": "groups = defaultdict(list)\nfor r in train_rows:\n    groups[r[\"ref\"] if len(r[\"ref\"].split()) > 6 else \"short:\" + r[\"id\"]].append(r)\nkeys = sorted(groups)\nrandom.Random(1234).shuffle(keys)\nfor i, k in enumerate(keys):\n    for r in groups[k]:\n        r[\"fold\"] = i % N_FOLDS\ntr_rows = [r for r in train_rows if r[\"fold\"] != VAL_FOLD]\nva_rows = [r for r in train_rows if r[\"fold\"] == VAL_FOLD]\nprint(\"training rows\", len(tr_rows), \"| held-out rows\", len(va_rows))\n\nrestorer_val = TextRestorer([r[\"ref\"] for r in tr_rows], ITEMS)\nrng = random.Random(1000 + VAL_FOLD)\nfor r in va_rows:\n    r[\"item\"], r[\"clean\"] = simulate(r[\"ref\"], rng)\n...\nva_sim = [r for r in va_rows if r[\"item\"]]\nbase_copy = report(\"unchanged clean text\", lambda r: r[\"clean\"], va_sim)\nbase_text = report(\"text-only repair\", lambda r: text_only(r[\"clean\"], restorer_val), va_sim)",
      "why": "Baselines without audio are the bar every audio model must beat; the restorer is built from training folds only, so the held-out rows never leak into it.",
      "from": "Course practice of baselines and held-out evaluation (week-5 notebook train/validation split). Grouping and the simulated task are my own (Beyond the course).",
      "gone": "No validation split, no baseline, no way to tell whether the models help.",
      "change": "See children: grouping threshold, seeds.",
      "alt": "Stratifying folds by row group (empty / damaged / short / long); not done. Fold 0 happens to hold 16 empty, 31 damaged, 24 short and 110 longer rows.",
      "num": "Printed: training rows 719 | held-out rows 181. Unchanged clean text 0.2555; text-only repair 0.2040.",
      "say": "Long transcripts are grouped by text so copies never straddle the split: 719 training and 181 held-out rows. Copying the clean text scores 0.2555 and the text-only repair 0.2040; every audio model must beat these.",
      "ask": [
       [
        "Why are short transcripts not grouped?",
        "Short replies like जी or हां are many different recordings of the same words. Grouping them by text would pile hundreds of clips into one fold, so each keeps its own key."
       ],
       [
        "Is the restorer leaking held-out text?",
        "No. restorer_val is built from the training folds only (tr_rows)."
       ]
      ],
      "c": [
       {
        "id": "t-c14-groups",
        "t": "Grouped folds: >6 words by text",
        "k": "decision",
        "loc": "Training · Cell 14",
        "sum": "Transcripts of more than 6 words are grouped by text; shorter ones each get their own key.",
        "what": "<code>groups[r[\"ref\"] if len(...) > 6 else \"short:\" + r[\"id\"]]</code>. Keys are sorted, shuffled with <code>Random(1234)</code>, and fold = index % 5, so a whole group lands in one fold.",
        "code": "groups = defaultdict(list)\nfor r in train_rows:\n    groups[r[\"ref\"] if len(r[\"ref\"].split()) > 6 else \"short:\" + r[\"id\"]].append(r)\nkeys = sorted(groups)\nrandom.Random(1234).shuffle(keys)\nfor i, k in enumerate(keys):\n    for r in groups[k]:\n        r[\"fold\"] = i % N_FOLDS",
        "why": "Only 801 of 900 transcripts are distinct; some long utterances appear in two clips (even with identical audio). If one trained and the other was held out, the model would have learnt the answer.",
        "from": "Data observation (cell 8). Group k-fold is a standard idea (scikit-learn GroupKFold), Beyond the course.",
        "gone": "Repeated long utterances could sit on both sides; the held-out score would be optimistic.",
        "change": "A lower threshold would start grouping short replies (जी जी) into huge groups and unbalance the folds. Not tested.",
        "alt": "sklearn <code>GroupKFold</code>; the hand-rolled version is 6 lines and seeded.",
        "say": "Long transcripts are grouped by their text, so a repeated sentence is always on one side only.",
        "ask": [
         [
          "Sorted then shuffled: why sort first?",
          "A set or dict order can vary; sorting makes the shuffle, and so the folds, the same in every run."
         ]
        ]
       },
       {
        "id": "t-c14-held",
        "t": "Held-out task: restorer + simulate",
        "k": "step",
        "loc": "Training · Cell 14",
        "sum": "restorer_val from training folds; each held-out row gets r[\"item\"], r[\"clean\"] with Random(1000 + fold).",
        "what": "The text repair is fitted on the 719 training rows only. Each of the 181 held-out rows is given a simulated deletion with a fixed generator, called once per row in order.",
        "code": "restorer_val = TextRestorer([r[\"ref\"] for r in tr_rows], ITEMS)\nrng = random.Random(1000 + VAL_FOLD)\nfor r in va_rows:\n    r[\"item\"], r[\"clean\"] = simulate(r[\"ref\"], rng)",
        "why": "The held-out rows must look exactly like test rows, and must be the same in every run so that set-ups are compared on the same task.",
        "gone": "No held-out task, so no honest score in this notebook.",
        "change": "Another seed draws another sample of the same task; scores would move by noise only (not measured). Fitting the restorer on all 900 rows would leak held-out words into the repair and flatter the score.",
        "alt": "Several deletions per held-out row (one per item present) for more rows: not done.",
        "num": "All 181 held-out rows contained a listed item (the four groups add up to 181)."
       },
       {
        "id": "t-c14-groupof",
        "t": "group_of: four kinds of row",
        "k": "func",
        "loc": "Training · Cell 14 · group_of()",
        "sum": "empty clean text → damaged words → short row (≤ 4 words) → longer row, checked in that order.",
        "what": "Labels a held-out row for the per-group columns of <code>report</code>. 'Damaged' means a one-letter item or broken tokens; 'short' is at most 4 words in the original. Note: this 4-word cut on the original differs from the decision rule's 8-word cut on the clean text.",
        "code": "def group_of(r):\n    if not r[\"clean\"]:\n        return \"empty clean text\"\n    if len(r[\"item\"]) == 1 or broken_tokens(r[\"clean\"]):\n        return \"damaged words\"\n    return \"short row (<= 4 words)\" if len(r[\"ref\"].split()) <= 4 else \"longer row\"",
        "why": "The groups behave very differently (empty rows cost 1.0 when copied, longer rows 0.088), so the total hides where a method helps.",
        "from": "My own analysis code.",
        "gone": "Only one total per method; the error analysis would be blind.",
        "change": "Grouping changes only the per-group columns of the report, never a prediction or the total. Using the decision rule's 8-word cut on the clean text would move some rows from 'longer' to 'short'.",
        "alt": "Group by kind of error instead (one place / several copies at one place / several places / damaged words), as the README error analysis does: 37.6% / 19.9% / 14.9% / 27.6% of the error.",
        "say": "group_of sorts held-out rows into empty, damaged, short and longer, so I can see where each method helps."
       },
       {
        "id": "t-c14-report",
        "t": "text_only · report",
        "k": "func",
        "loc": "Training · Cell 14 · report()",
        "sum": "text_only = restore_info or empty_guess; report = mean row_wer overall and per group.",
        "what": "<code>text_only(clean, restorer)</code>: the audio-free answer (repaired text, or हम्म for an empty row). <code>report(title, pred, rows)</code> prints the per-clip WER averaged over the rows and per group.",
        "code": "def text_only(clean, restorer):\n    return restorer.restore_info(clean)[0] if clean else restorer.empty_guess\n\n\ndef report(title, pred, rows):\n    by, n = defaultdict(float), Counter()\n    for r in rows:\n        g = group_of(r)\n        by[g] += row_wer(r[\"ref\"], pred(r))\n        n[g] += 1\n    tot = sum(by.values()) / max(1, len(rows))\n    print(\"%-44s %.4f | %s\" % (title, tot, \" | \".join(\"%s %.3f (n %d)\" % (g, by[g] / n[g], n[g]) for g in sorted(n))))\n    return tot",
        "why": "One function for every comparison guarantees the same metric everywhere (per clip, as on the board).",
        "from": "My own code; WER from the course definition.",
        "gone": "No baselines or comparison tables.",
        "change": "Pooled WER (total errors / total words, what <code>evaluate.load(\"wer\")</code> gives in the week-7 notebook) would weight long rows more and hide the short ones: copying the clean text is about 0.09 pooled against 0.2555 per clip on fold 0. Choices made on pooled WER would ignore the rows that cost most on the board.",
        "alt": "jiwer or <code>evaluate</code> WER per row, then a mean (the course's tools): same numbers, one more dependency.",
        "say": "report averages the row WER over clips, exactly like the leaderboard, and splits it by group."
       },
       {
        "id": "t-c14-base",
        "t": "Baselines: 0.2555 copy, 0.2040 text",
        "k": "result",
        "loc": "Training · Cell 14 output",
        "sum": "Held-out fold 0 (181 rows): copy 0.2555; text-only repair 0.2040.",
        "what": "Unchanged clean text 0.2555: damaged 0.318 (n 31), empty 1.000 (n 16), longer 0.088 (n 110), short 0.444 (n 24). Text-only repair 0.2040: damaged 0.126, empty 0.792, others unchanged.",
        "from": "Training cell 14 output (run log). Five-fold equivalents: 0.251 and 0.207.",
        "say": "Copying scores 0.2555; the text repair brings damaged rows from 0.318 to 0.126 and empty rows from 1.0 to 0.79."
       }
      ]
     },
     {
      "id": "t-md-sel",
      "t": "Md 16 · §6 Model selection",
      "k": "stage",
      "loc": "Training · Cell 16 (markdown)",
      "sum": "Earlier five-fold sweep of set-ups; three families chosen; negative results kept on purpose.",
      "what": "A table of per-clip WER on held-out rows with text, from earlier five-fold runs of this same code (same folds, same simulated deletions): text-only 0.161; large-v3 LoRA r 32 on the decoder, 5 epochs 0.133; Hindi medium 0.138; Hindi large-v2 0.139; large-v3 r 16, 3 epochs 0.139; r 64, 8 epochs 0.141; large-v3-turbo full decoder 0.139 to 0.144; encoder output cut to 15 s 0.146; three models added 0.127. <b>Choice:</b> the three families in <code>MEMBERS</code>.",
      "why": "The scorer must judge short candidate texts against audio, so a strong multilingual speech model with a text decoder fits. Each chosen family was the best of its kind; together they were best.",
      "from": "My own experiments (author run notes waves 1–2, 418 held-out rows with text over five folds).",
      "gone": "The choice of models and hyperparameters would have no evidence.",
      "change": "Bigger adapter + more epochs (r 64, 8 epochs) was worse (0.141): overfitting 900 clips. Cutting the encoder output to the 15 s that hold audio was worse (0.146), so the full 30 s window is kept.",
      "alt": "Also rejected: a nearest-neighbour vote in an audio-embedding space for empty rows (0.25 to 0.46 accuracy, majority 0.38: no signal), ranking losses, encoder LoRA (author run notes).",
      "warn": "The Kaggle copy's section 6 has only this earlier sweep. The five-fold table of the <b>final</b> recipe (three models 0.179, six models 0.174 on 894 clips) is only in the ZIP copy; quote it from the numbers card.",
      "say": "I compared set-ups on five folds. Large-v3 with LoRA rank 32 on the decoder was best alone, the two Hindi models were close, and the three added together were best. Bigger adapters and cutting the audio window were worse.",
      "ask": [
       [
        "Why Whisper and not wav2vec2 + CTC from week 7?",
        "CTC predicts each frame's character independently, with no model of the text. Whisper's decoder is a language model conditioned on the audio, so it can score a whole candidate text, including how a filler is spelled."
       ],
       [
        "Why keep the full 30-second window when clips are at most 15 s?",
        "Cutting the encoder output to 750 frames changed what the pre-trained decoder sees; the starting loss jumped from 0.3 to 6.6 and held-out WER got worse (0.146 vs 0.133)."
       ]
      ],
      "c": [
       {
        "id": "t-sel-table",
        "t": "Sweep: 0.133 / 0.138 / 0.139 → 0.127",
        "k": "result",
        "loc": "Training · Cell 16 table",
        "sum": "Best single 0.133 (large-v3 r 32, 5 ep); three families added 0.127; text-only 0.161.",
        "what": "Per-clip WER on 418 held-out rows with text (five folds). Lower is better. A paired bootstrap put the three-model gain over large-v3 alone at −0.0062 (90% interval −0.0163 to +0.0038): differences under about 0.01 on these rows are not evidence (author run notes).",
        "from": "Markdown cell 16; author run notes.",
        "say": "Large-v3 alone 0.133, the Hindi models 0.138 and 0.139, the three together 0.127, against 0.161 without audio."
       }
      ]
     },
     {
      "id": "t-c18",
      "t": "8 · Cell 18 · The scorer (212 lines)",
      "k": "stage",
      "loc": "Training · Cell 18 (= Inference · Cell 11, identical)",
      "sum": "Scorer: the frozen encoder runs once per clip; the decoder scores candidate texts by teacher forcing.",
      "what": "Defines the device and mixed-precision helpers, audio loading, and the <code>Scorer</code> class that wraps one Whisper model: <code>cache_encoder</code> (encoder output once per clip), <code>score_texts</code> (log P(text | audio) for many texts), <code>greedy</code> (free transcription, diagnostic only), <code>probe</code> (builds and scores the candidates of one row) and <code>panel</code> (filler-only texts for empty rows), plus <code>panel_texts</code>. The inference notebook's cell 11 is the same code.",
      "code": "from transformers import WhisperForConditionalGeneration, WhisperProcessor\nfrom transformers.modeling_outputs import BaseModelOutput\n\nDEV = \"cuda:0\" if torch.cuda.is_available() else \"cpu\"       # one GPU only, whatever the session exposes\n...\nclass Scorer:\n    \"\"\"A Whisper model used as a scorer: the frozen encoder runs once per clip, the decoder scores candidate texts.\"\"\"\n...\n    def cache_encoder(self, ids, audio_path, bs=16, log_every=320):\n...\n    def score_texts(self, enc_one, texts, bs=64, token_budget=4000):\n...\n    def greedy(self, ids, bs=16, max_new=380):\n...\n    def probe(self, clip_id, clean, restorer, items, orig=None, top_gaps=4, min_first=-7.0):\n...\n    def panel(self, clip_id, texts):",
      "why": "This is the heart of the method. The encoder is frozen, so its output for a clip never changes: compute it once, then each candidate costs only a decoder pass. Training (fit) and scoring use the same token alignment.",
      "from": "Whisper encoder–decoder (course speech notes <code>notes/speech/speech-part-2.md</code>; graded assignment 7 fine-tunes whisper-tiny, <code>practice/Week 7 Assignment/</code>). Teacher forcing and the label shift: lecture-3 p22–31, pretraining-gpt cell 50. Scoring candidates is Beyond the course.",
      "gone": "No scores: the method falls back to the text-only repair (0.207 five-fold).",
      "change": "See children: batch budget, gap shortlist, thresholds.",
      "alt": "<code>model.generate()</code> with constrained decoding; scoring a closed list is simpler and exact.",
      "say": "Whisper has an encoder that listens and a decoder that writes. I run the frozen encoder once per clip and cache it. The decoder then scores each candidate text: the sum of log-probabilities of its tokens.",
      "ask": [
       [
        "Why cache the encoder?",
        "It is frozen, so its output for a clip never changes. 1,500 × 1,280 fp16 numbers = 3.84 MB per clip; after that each candidate costs only a decoder pass, in all 5 epochs and for every candidate."
       ],
       [
        "Why no generate()?",
        "I do not need new text, only a score for texts I already have. Teacher forcing gives the log-probability of each actual token in one pass."
       ]
      ],
      "c": [
       {
        "id": "s-dev",
        "t": "DEV · amp · free_gpu",
        "k": "config",
        "loc": "Training · Cell 18 = Inference · Cell 11 · DEV, amp(), free_gpu()",
        "sum": "cuda:0 only; fp16 autocast; garbage-collect and empty the CUDA cache between models.",
        "what": "<code>DEV</code> is the first GPU (CPU fallback). <code>amp()</code> returns an fp16 autocast context. <code>free_gpu()</code> runs the garbage collector and <code>torch.cuda.empty_cache()</code>. <code>cudnn.benchmark = False</code> keeps the convolution algorithm choice fixed.",
        "code": "DEV = \"cuda:0\" if torch.cuda.is_available() else \"cpu\"       # one GPU only, whatever the session exposes\ntorch.backends.cudnn.benchmark = False\n\n\ndef amp():\n    return torch.autocast(\"cuda\", dtype=torch.float16, enabled=DEV.startswith(\"cuda\"))\n\n\ndef free_gpu():\n    import gc\n    gc.collect()\n    if DEV.startswith(\"cuda\"):\n        torch.cuda.empty_cache()",
        "why": "The T4 (Turing) has no bf16, so mixed precision means fp16. Models are loaded one after another on one 15 GB GPU, so memory must be released before the next.",
        "from": "Course: fp16 on a T4 (week-7 and week-8 notebooks use <code>fp16=True</code>; author notes: T4 → fp16, not bf16). PyTorch autocast.",
        "gone": "Without autocast: fp32 activations, about twice the memory and slower. Without free_gpu: the second model might not fit.",
        "change": "bf16 is not supported on a T4. Using both GPUs (DataParallel) was possible but unnecessary: the run took 129.9 min on one.",
        "alt": "Use both T4s, one model each in parallel (about half the time; not done). <code>torch.compile</code>: not tested (Beyond the course).",
        "warn": "Kaggle exposed two T4s ('GPUs visible: 2'); this line pins all work to cuda:0.",
        "say": "Everything runs on the first GPU, with fp16 autocast because the T4 has no bf16, and memory is freed between models."
       },
       {
        "id": "s-load",
        "t": "load16k: audio to 16 kHz mono",
        "k": "func",
        "loc": "Training · Cell 18 = Inference · Cell 11 · load16k()",
        "sum": "soundfile reads float32; average channels to mono; resample 44.1 kHz → 16 kHz with torchaudio.",
        "what": "Reads the WAV as float32 with soundfile, averages channels to mono, and resamples with <code>torchaudio.functional.resample</code> when the rate is not 16 kHz (all clips are 44.1 kHz).",
        "code": "def load16k(path):\n    wav, sr = sf.read(path, dtype=\"float32\", always_2d=True)\n    wav = wav.mean(1)\n    if sr != 16000:\n        import torchaudio\n        wav = torchaudio.functional.resample(torch.from_numpy(wav), sr, 16000).numpy()\n    return np.ascontiguousarray(wav)",
        "why": "Whisper's feature extractor expects 16 kHz audio; a wrong rate would stretch every sound in time.",
        "from": "Course: resampling to 16 kHz (week-5/7 notebooks <code>cast_column(\"audio\", Audio(sampling_rate=16000))</code>; week-6 ffmpeg to 16 kHz mono).",
        "gone": "Feature extraction at 44.1 kHz input would be wrong (the extractor would warn or mis-scale time).",
        "change": "Skipping the resample (feeding 44.1 kHz samples as if they were 16 kHz) would play every clip 2.76 times slower to the model, and the scores would be meaningless. Taking one channel instead of the mean changes nothing here: every clip is mono ({(44100, 1): 1000}, training cell 8).",
        "alt": "librosa <code>load(path, sr=16000)</code>, ffmpeg to 16 kHz mono (week-6 notebook), or a datasets column cast to <code>Audio(sampling_rate=16000)</code> (week-5 and week-7 notebooks). Same audio, other tools; torchaudio is used because it comes with torch.",
        "say": "The clips are 44.1 kHz, so I average to mono and resample to the 16 kHz that Whisper expects."
       },
       {
        "id": "s-init",
        "t": "Scorer.__init__ · text_ids",
        "k": "step",
        "loc": "Training · Cell 18 = Inference · Cell 11 · Scorer.__init__(), text_ids()",
        "sum": "Prefix = 4 special tokens looked up by name; EOT; maxlen 448; text tokens without special tokens.",
        "what": "<code>prefix</code> = &lt;|startoftranscript|> &lt;|hi|> &lt;|transcribe|> &lt;|notimestamps|>, looked up with <code>convert_tokens_to_ids</code>. <code>eot</code> = &lt;|endoftext|>, which also pads. <code>maxlen</code> = 448 decoder positions. <code>text_ids</code> tokenises plain text with no special tokens. <code>enc</code> holds the encoder cache, <code>first</code> the first-token cache.",
        "code": "    def __init__(self, model, proc, lang=\"hi\"):\n        self.model, self.proc, self.tok = model, proc, proc.tokenizer\n        ids = self.tok.convert_tokens_to_ids\n        self.eot = ids(\"<|endoftext|>\")\n        self.prefix = [ids(\"<|startoftranscript|>\"), ids(\"<|%s|>\" % lang), ids(\"<|transcribe|>\"), ids(\"<|notimestamps|>\")]\n        self.maxlen = int(getattr(model.config, \"max_target_positions\", 448))\n        self.enc = {}\n        self.first = {}\n\n    def text_ids(self, text):\n        return self.tok(text, add_special_tokens=False).input_ids",
        "why": "Ids are looked up by name, never hard-coded: large-v3 added a language token, so its task tokens sit one id higher than in the medium / large-v2 tokenizers. That is why each family loads its own processor.",
        "from": "Whisper's prompt format (Hugging Face Whisper docs); course graded assignment 7 sets language and task on the processor (<code>practice/Week 7 Assignment/week7_assignment.ipynb</code> cell 10).",
        "gone": "Hard-coded ids would be wrong for one of the families.",
        "change": "A different language token (e.g. none) would make the decoder guess the language; not tested.",
        "alt": "<code>processor.get_decoder_prompt_ids(language=\"hi\", task=\"transcribe\")</code> builds the same prompt (Hugging Face API); graded assignment 7 sets language and task on the processor (cell 10).",
        "say": "Each candidate starts with four special tokens: start of transcript, Hindi, transcribe, no timestamps. I look them up by name because the tokenizers differ."
       },
       {
        "id": "s-cache",
        "t": "cache_encoder · enc_batch · logits",
        "k": "func",
        "loc": "Training · Cell 18 = Inference · Cell 11 · cache_encoder()",
        "sum": "Encoder output once per clip, kept on the CPU in fp16: 1,500 positions × d_model.",
        "what": "For each batch of 16 clips: load16k → <code>feature_extractor</code> (log-mel padded to 30 s = 3,000 frames; 128 bins for large-v3, 80 for the others) → encoder in fp16 → 1,500 × d vectors (stride-2 conv stem), stored on the CPU. <code>enc_batch</code> stacks cached outputs back onto the GPU; <code>logits</code> runs only the decoder, passing the cache as <code>encoder_outputs</code>.",
        "code": "    @torch.no_grad()\n    def cache_encoder(self, ids, audio_path, bs=16, log_every=320):\n        \"\"\"Run the encoder once for each clip and keep its output (fp16, on the CPU).\"\"\"\n        self.model.eval()\n        for s in range(0, len(ids), bs):\n            chunk = [i for i in ids[s:s + bs] if i not in self.enc]\n            if not chunk:\n                continue\n            wavs = [load16k(audio_path[i]) for i in chunk]\n            feats = self.proc.feature_extractor(wavs, sampling_rate=16000, return_tensors=\"pt\").input_features\n            with amp():\n                e = self.model.get_encoder()(feats.to(DEV, torch.float16)).last_hidden_state\n            for i, x in zip(chunk, e):\n                self.enc[i] = x.to(torch.float16).cpu()\n...\n    def enc_batch(self, ids):\n        return torch.stack([self.enc[i] for i in ids]).to(DEV)\n\n    def logits(self, enc, inp, use_cache=False):\n        with amp():\n            return self.model(encoder_outputs=BaseModelOutput(last_hidden_state=enc), decoder_input_ids=inp,\n                              use_cache=use_cache).logits",
        "why": "The encoder is frozen (LoRA only on the decoder), so its output never changes. Caching makes 5 training epochs take 6 to 11 minutes and makes each candidate cost only a decoder pass. The LoRA on cross-attention k/v still lets the decoder learn new ways to read this fixed output.",
        "from": "Course: Whisper feature extractor → log-mel, 30 s window (graded assignment 7, cell 10). Caching frozen features is like the week-5 notebook, which extracts wav2vec2 features once and trains a CNN on them (<code>notes/notebooks/week-5-lecture-colab.md</code>).",
        "gone": "The encoder (about half the model) would run for every batch and every candidate: many times slower.",
        "change": "Keeping only the first 750 frames (15 s) was tested: worse (0.146 vs 0.133), so all 1,500 are kept.",
        "alt": "Run the full model every step, as Seq2SeqTrainer does in graded assignment 7 (simple, many times slower). Cache on disk instead of RAM. Cache in fp32: about 7.7 GB of CPU RAM for 1,000 large-model clips instead of 3.8 GB, no gain expected.",
        "num": "Cache time for 1,000 clips: 4.1 / 2.8 / 4.7 min. Memory: 1,500 × 1,280 × 2 bytes = 3.84 MB per clip (large), about 3.8 GB of CPU RAM for 1,000 clips.",
        "say": "The frozen encoder runs once per clip and its output is kept, so training epochs and candidate scoring only run the decoder."
       },
       {
        "id": "s-score",
        "t": "score_texts: log P(text | audio)",
        "k": "func",
        "loc": "Training · Cell 18 = Inference · Cell 11 · score_texts()",
        "sum": "Teacher-forced sum of log-probabilities of the actual tokens, text tokens + EOT, batched.",
        "what": "Builds <code>prefix + text tokens + EOT</code> for every candidate, pads with EOT, runs the decoder on <code>inp[:, :-1]</code> with one clip's encoder output repeated (<code>expand</code>, no copy), takes log_softmax in fp32, gathers the log-probability of each actual next token and sums from the first text token to EOT.",
        "code": "    @torch.no_grad()\n    def score_texts(self, enc_one, texts, bs=64, token_budget=4000):\n        \"\"\"log P(text | audio) for many candidate texts of one clip (teacher forcing).\"\"\"\n        seqs_all = [self.prefix + self.text_ids(t)[: self.maxlen - len(self.prefix) - 1] + [self.eot] for t in texts]\n        longest = max((len(q) for q in seqs_all), default=1)\n        bs = max(2, min(bs, token_budget // longest))        # the vocabulary sized logits need a token budget\n        res = []\n        for s in range(0, len(seqs_all), bs):\n            seqs = seqs_all[s:s + bs]\n            L = max(len(q) for q in seqs)\n            inp = torch.full((len(seqs), L), self.eot, device=DEV)\n            for i, q in enumerate(seqs):\n                inp[i, :len(q)] = torch.tensor(q, device=DEV)\n            lp = torch.log_softmax(self.logits(enc_one.expand(len(seqs), -1, -1), inp[:, :-1]).float(), -1)\n            tl = lp.gather(2, inp[:, 1:, None])[:, :, 0]\n            for i, q in enumerate(seqs):\n                res.append(tl[i, len(self.prefix) - 1:len(q) - 1].sum().item())\n        return res",
        "why": "This number is how likely Whisper finds this exact text for this audio. Candidates differ by one filler, so the comparison is about the filler and its effect on the following words.",
        "from": "Course: causal LM probability = product of next-token probabilities (lecture-3 p22–28); <code>logits[:, :-1]</code> vs <code>target_ids[:, 1:]</code> as in <code>notes/notebooks/hf-repo/eval-mmlu-cli.md</code> lines 27–30. Applying it to Whisper candidates is Beyond the course.",
        "gone": "No scores, no method.",
        "change": "Average instead of sum (length normalisation) would stop penalising extra tokens; not tested. Excluding EOT would stop the model judging where the text ends.",
        "alt": "Score per token (the sum divided by the length) to remove the length penalty: not tested. Take fillers from a free transcript instead of scoring candidates: an early five-fold test with large-v3-turbo gave 0.2069 against 0.2105 for text-only, while scored insertions gave 0.1442 against 0.1606 on the probed rows (author run notes, wave 1).",
        "say": "I feed each whole candidate at once. Each position predicts the next token; I pick the log-probability of the token that really comes next and add them up, end token included.",
        "ask": [
         [
          "Why include the end-of-text token in the sum?",
          "So the model also judges where the text should stop. A missing filler at the end is caught because EOT becomes less likely there."
         ],
         [
          "Why .float() before log_softmax?",
          "The model runs in fp16; summing many log-probabilities is done in fp32 for precision."
         ]
        ],
        "c": [
         {
          "id": "s-sc-tf",
          "t": "Shift: inp[:, :-1] → inp[:, 1:]",
          "k": "step",
          "loc": "Training · Cell 18 = Inference · Cell 11 · score_texts()",
          "sum": "The input drops the last token; the targets drop the first: position t predicts token t+1.",
          "what": "Teacher forcing: the decoder sees the true previous tokens, not its own guesses. Dropping the last input and the first target lines up logit t with token t+1. Hugging Face does this shift inside the model when <code>labels</code> are passed; here it is written out.",
          "code": "            lp = torch.log_softmax(self.logits(enc_one.expand(len(seqs), -1, -1), inp[:, :-1]).float(), -1)\n            tl = lp.gather(2, inp[:, 1:, None])[:, :, 0]",
          "why": "The cached encoder output is passed directly, so the model's built-in label handling is not used; the shift must be done by hand, exactly as in training (<code>fit</code>).",
          "from": "Course: label shift inside causal LMs, pretraining-gpt cell 50 (<code>notes/notebooks/hf-repo/pretraining-gpt.md</code>); eval-mmlu-cli lines 27–30.",
          "gone": "Each position would be scored on predicting itself, which the model was never trained for, so the scores would mean nothing.",
          "change": "A shift in only one of fit and score_texts would make training and scoring disagree.",
          "alt": "Pass <code>labels</code> and let Hugging Face shift them (as in the course's Trainer notebooks). It returns one mean loss per batch, so per-candidate sums would still need the logits.",
          "say": "Position t predicts token t plus one, so I feed all tokens but the last and compare with all tokens but the first."
         },
         {
          "id": "s-sc-sum",
          "t": "gather + sum from first text token",
          "k": "step",
          "loc": "Training · Cell 18 = Inference · Cell 11 · score_texts()",
          "sum": "gather picks log P(actual next token); the sum runs over positions len(prefix)−1 … len(q)−2.",
          "what": "<code>tl[i, t]</code> = log P(token t+1 | tokens ≤ t, audio). The sum starts at position 3 (input &lt;|notimestamps|>, which predicts the first text token) and ends at the position that predicts EOT. The prefix itself is never scored.",
          "code": "            for i, q in enumerate(seqs):\n                res.append(tl[i, len(self.prefix) - 1:len(q) - 1].sum().item())",
          "why": "score(text) = Σ<sub>t</sub> log P(y<sub>t</sub> | y<sub>&lt;t</sub>, audio). The same positions carry labels in training (<code>lab</code> in fit), so the score is exactly the training objective.",
          "gone": "No single score per candidate, so nothing to compare.",
          "change": "Starting the sum at the prefix adds the same constant to every candidate of a clip (no change in ranking). Leaving out EOT would stop the model judging where the text ends; dividing by the length would remove the penalty for extra tokens. Neither tested.",
          "alt": "Mean log-probability per token (length normalisation): not tested.",
          "say": "I add the log-probabilities from the first text token to the end token; the four start tokens are fixed, so they are not counted."
         },
         {
          "id": "s-sc-pad",
          "t": "EOT padding, no attention mask",
          "k": "check",
          "loc": "Training · Cell 18 = Inference · Cell 11 · score_texts()",
          "sum": "Right padding with EOT is safe without a mask: causal attention never looks right, pads not summed.",
          "what": "Shorter candidates in a batch are padded on the right with the EOT id. No decoder attention mask is passed.",
          "code": "            inp = torch.full((len(seqs), L), self.eot, device=DEV)\n            for i, q in enumerate(seqs):\n                inp[i, :len(q)] = torch.tensor(q, device=DEV)",
          "why": "The decoder's self-attention is causal, so a real token only attends to tokens on its left; pads to its right cannot change it. Pad positions are outside the summed range.",
          "from": "Course: padding side and causal masks (pretraining-gpt cells 19, 30–33, <code>padding_side='right'</code>; lecture-3 p28–31).",
          "gone": "Not applicable: removing padding would require scoring texts one at a time (slower).",
          "change": "Left padding would move the prefix to other positions, so the position-based sum would cover the wrong tokens and the decoder's learned positions would shift. Another pad id changes nothing, as long as pads stay outside the sum (from reading the code).",
          "alt": "Pass a decoder attention mask, or score one text at a time (no padding, much slower).",
          "say": "Pads are on the right, and the decoder only looks left, so the pads change nothing and are not summed."
         },
         {
          "id": "s-sc-budget",
          "t": "token_budget = 4000",
          "k": "config",
          "loc": "Training · Cell 18 = Inference · Cell 11 · score_texts() arguments",
          "sum": "Batch size shrinks for long texts: bs = max(2, min(64, 4000 // longest)).",
          "what": "Logits have shape batch × length × vocabulary (about 51,866), in fp32 after <code>.float()</code>. The budget caps batch × length at about 4,000 tokens.",
          "code": "        bs = max(2, min(bs, token_budget // longest))        # the vocabulary sized logits need a token budget",
          "why": "64 sequences of 448 tokens would need about 5.5 GiB of fp32 logits alone; an earlier run hit exactly this out-of-memory error.",
          "gone": "Long rows would run out of GPU memory; probe would mark them failed.",
          "change": "A larger budget is faster but risks memory errors on long rows; smaller is slower. Not tuned beyond fixing the error.",
          "alt": "Sort candidates by length so batches waste less padding, or take log_softmax in fp16 (less memory, less precise). Not tested."
         }
        ]
       },
       {
        "id": "s-greedy",
        "t": "greedy (diagnostic transcription)",
        "k": "func",
        "loc": "Training · Cell 18 = Inference · Cell 11 · greedy()",
        "sum": "Plain greedy decoding with a KV cache; used only to report held-out transcript WER.",
        "what": "Starts from the prefix, feeds back the argmax token each step with <code>past_key_values</code>, blocks every special token after EOT (<code>logits[:, self.eot + 1:] = -inf</code>), stops at EOT or 380 new tokens.",
        "code": "    @torch.no_grad()\n    def greedy(self, ids, bs=16, max_new=380):\n        \"\"\"Plain greedy transcripts (used only to report transcript quality).\"\"\"\n...\n                with amp():\n                    o = self.model(encoder_outputs=BaseModelOutput(last_hidden_state=enc), decoder_input_ids=cur,\n                                   past_key_values=past, use_cache=True)\n                past = o.past_key_values\n                logits = o.logits[:, -1].float()\n                logits[:, self.eot + 1:] = -float(\"inf\")\n                nxt = logits.argmax(-1)",
        "why": "It measures what free transcription would score, the evidence that scoring candidates is better.",
        "from": "Course: greedy autoregressive generation (lecture-3 p36–38 '&lt;go&gt;' generation; week-6 Whisper ASR).",
        "gone": "Only the diagnostic line 'pooled WER 0.283' in cell 21 would disappear; no prediction uses it.",
        "change": "Beam search or a longer max_new would change only the diagnostic WER (0.283 / 0.302 / 0.296); no prediction uses greedy.",
        "alt": "<code>model.generate()</code> as in graded assignment 7 (same greedy result expected); the hand loop reuses the cached encoder output and the same fp16 path as scoring.",
        "num": "Held-out pooled WER of the fold models: 0.283 / 0.302 / 0.296 (cell 21).",
        "warn": "It is part of the shared Scorer class but is <b>not called</b> in the inference notebook.",
        "say": "greedy is normal transcription. I only use it to show that writing the transcript from scratch is much worse than scoring candidates."
       },
       {
        "id": "s-probe",
        "t": "probe: build and score candidates",
        "k": "func",
        "loc": "Training · Cell 18 = Inference · Cell 11 · probe()",
        "sum": "For one row: repair, feasible items, one pass for S0 and gap suspicion, score item × gap, extra copies.",
        "what": "Returns a record: <code>S0</code> (unchanged text), <code>cand</code> = [item, gap, score], <code>cand2</code> = extra copies of the best item, <code>base</code>/<code>letter</code> if words were repaired, <code>S_true</code> for validation rows, <code>empty</code> or <code>failed</code> flags. <code>probe_decide</code> / <code>ensemble_decide</code> turn it into text.",
        "code": "    @torch.no_grad()\n    def probe(self, clip_id, clean, restorer, items, orig=None, top_gaps=4, min_first=-7.0):\n        \"\"\"Score the unchanged text and every plausible single insertion of a listed item, then extra copies of the\n        best one. Returns a record that probe_decide / ensemble_decide turn into the restored text.\"\"\"\n        rec = {\"id\": clip_id, \"clean\": clean}\n        if orig is not None:\n            rec[\"orig\"] = orig\n        if not clean:\n            rec[\"empty\"] = True\n            return rec\n...\n        cands = [(x, g) for g in sel for x in feas if first(x, g) > min_first or len(words) <= 8]\n        texts = [insert_at(words, x, [g]) for x, g in cands]\n        if orig is not None:\n            texts.append(orig)",
        "why": "The rule allows only a few texts: one feasible item at one gap. Scoring all of them on long rows would be slow, so a cheap first pass picks the likely gaps.",
        "from": "My own design (Beyond the course).",
        "gone": "No candidates for rows with text.",
        "change": "Inference scored 8,642 / 8,027 / 8,239 candidates for 100 test rows (about 80 per row).",
        "alt": "Scoring every gap on long rows (a 'div' proposal that compares at the first differing token was tried in five-fold runs: no gain on longer rows, 0.0769 vs 0.0752; author run notes wave 3).",
        "say": "probe builds the candidates of one row: only fillers that could have been deleted, at the gaps the model finds suspicious, then scores them all.",
        "ask": [
         [
          "How many candidates per row?",
          "Up to (feasible items) × (gaps). Short rows try every gap; long rows the 4 most suspicious plus the first and last. About 80 per test row on average."
         ]
        ],
        "c": [
         {
          "id": "s-pr-feas",
          "t": "Feasible items · repaired rows",
          "k": "step",
          "loc": "Training · Cell 18 = Inference · Cell 11 · probe()",
          "sum": "Damaged row: only the letter (d, d d, d d d). Otherwise: listed items NOT in the clean text.",
          "what": "<code>restorer.restore_info(clean)</code> first. If a letter was found, the words are rebuilt and only that letter can still be missing. Otherwise the deleted item cannot still be present. The test is a plain substring test, like the rule, so short items such as ओ or उ drop out whenever those letters appear anywhere in the text.",
          "code": "        base_text, d_letter = restorer.restore_info(clean)\n        if d_letter is not None:               # damaged words were rebuilt; only that letter can still be missing\n            rec[\"base\"], rec[\"letter\"] = base_text, d_letter\n            feas = [d_letter, d_letter + \" \" + d_letter, \" \".join([d_letter] * 3)]\n        else:                                   # the deleted item cannot still be present in the clean text\n            feas = [x for x in items if x not in clean]",
          "why": "The rule itself rules some items out; fewer candidates means fewer chances for a wrong one to win by noise.",
          "gone": "All 29 items would be scored everywhere, including items that cannot be the deleted one.",
          "change": "Allowing items still present in the text would add candidates the rule forbids, and more chances for a wrong one to win by noise (not tested).",
          "alt": "A frequency prior on the items, added to the gains: tested on 418 rows; weight 0 was best (0.1272, others 0.1254 to 0.1399; chosen on half the rows it gave 0.1349 on the other half; author run notes).",
          "say": "A filler that is still in the clean text cannot be the deleted one, so I skip it. If words were damaged, only that letter can be missing."
         },
         {
          "id": "s-pr-tok",
          "t": "Word-by-word tokens · one pass · S0",
          "k": "step",
          "loc": "Training · Cell 18 = Inference · Cell 11 · probe()",
          "sum": "Tokenise each word separately so every gap has a token position; one decoder pass gives S0.",
          "what": "The first word is tokenised as is, later words as <code>\" \" + word</code>, so the start position of every word (and of the gap after the last word) is known. One forward pass over the unchanged text gives all log-probabilities; their sum from the first text token is <code>S0</code>.",
          "code": "        words = base_text.split()\n        pieces = [self.text_ids(words[0])] + [self.text_ids(\" \" + x) for x in words[1:]]\n        body = [t for p in pieces for t in p][: self.maxlen - len(self.prefix) - 1]\n        seq = self.prefix + body + [self.eot]\n        starts, s = [], len(self.prefix)\n        for p in pieces:\n            starts.append(s)\n            s += len(p)\n        starts.append(s)                        # the gap after the last word\n        inp = torch.tensor([seq], device=DEV)\n        lp = torch.log_softmax(self.logits(enc, inp[:, :-1])[0].float(), -1)\n        tl = lp.gather(1, inp[0, 1:, None])[:, 0]\n        rec[\"S0\"] = round(tl[len(self.prefix) - 1:].sum().item(), 3)",
          "why": "Whisper's byte-level BPE splits a Devanagari word into many tokens (each character is 3 UTF-8 bytes). Tokenising per word keeps the word-to-token map exact.",
          "from": "Course: BPE (lecture-2 p12–33); Whisper uses byte-level BPE (Beyond the course detail).",
          "gone": "Whole-text tokenising gives almost the same tokens (the tokenizer splits at spaces), but the start of each word would have to be recovered afterwards.",
          "change": "A leading space on the first word would not match training, where the transcript is tokenised without one, so scores would shift (not measured).",
          "alt": "The fast tokenizer's offset mapping (<code>return_offsets_mapping</code>) to map tokens to words in one call: not tested.",
          "say": "I tokenise word by word so I know where each gap is, and one pass gives the score of the unchanged text, S0."
         },
         {
          "id": "s-pr-prop",
          "t": "Gap suspicion: prop · first_ids",
          "k": "step",
          "loc": "Training · Cell 18 = Inference · Cell 11 · probe(), first_ids()",
          "sum": "prop[g] = best item's first-token log-prob at gap g minus the actual next token's log-prob.",
          "what": "At each gap, compare how much the model would rather <i>start</i> a feasible item there than say the next clean word (or EOT after the last word). <code>first_ids(word)</code> caches the item's first token without and with a leading space (gap 0 uses the no-space form).",
          "code": "        gaps = [g for g, st in enumerate(starts) if st - 1 < lp.shape[0]]\n        nxt = {g: tl[starts[g] - 1].item() for g in gaps}\n\n        def first(x, g):\n            return lp[starts[g] - 1, self.first_ids(x.split()[0])[0 if g == 0 else 1]].item()\n\n        # a gap is suspicious when the model would rather start a listed item there than say the next clean word\n        prop = {g: max(first(x, g) for x in feas) - nxt[g] for g in gaps}",
          "why": "It reuses the S0 pass, so the shortlist costs nothing extra.",
          "gone": "No gap ranking: long rows would have to try every gap (slower) or a fixed set.",
          "change": "Comparing at the first token where item and next word differ ('div' proposal) put the true gap on the shortlist more often but did not improve longer rows (0.0769 / 0.0761 vs 0.0752, author run notes wave 3).",
          "alt": "Score every gap with every item on long rows, batched; not done for time.",
          "warn": "Known weakness: in Whisper's byte-level BPE most Devanagari words and most items start with the same first token (id 8485 = a space plus the first two UTF-8 bytes; pipeline.html), so prop is exactly 0 at 21 of 30 gaps on average and ties fall to the earliest gaps. The true gap made the long-row shortlist in only 143 of 211 rows (68%) (author run notes). Short rows are unaffected (every gap is tried).",
          "say": "A gap is suspicious when the model would rather start a filler there than say the next word."
         },
         {
          "id": "s-pr-sel",
          "t": "Shortlist: 4 gaps + ends · min_first",
          "k": "config",
          "loc": "Training · Cell 18 = Inference · Cell 11 · probe() arguments",
          "sum": "≤ 8 words: every gap. Longer: top_gaps = 4 by prop plus first and last; first token > −7.",
          "what": "Long rows keep the 4 most suspicious gaps plus gap 0 and the last gap. A candidate is scored only if its first token has log-probability above <code>min_first = -7.0</code> (about 0.001) at that gap; short rows skip this filter.",
          "code": "        if len(words) <= 8:\n            sel = list(gaps)\n        else:\n            sel = sorted(gaps, key=lambda g: -prop[g])[:top_gaps]\n            for g in (0, gaps[-1]):\n                if g not in sel:\n                    sel.append(g)\n        cands = [(x, g) for g in sel for x in feas if first(x, g) > min_first or len(words) <= 8]",
          "why": "Fillers often sit at the start or the end of an utterance, so those gaps are always tried. The rest bounds the time on 60-word rows.",
          "gone": "Scoring every gap on long rows: slower; a fixed shortlist experiment gave no gain (0.0769 / 0.0761 vs 0.0752 on longer rows, author run notes wave 3).",
          "change": "More gaps: more recall of the true gap, more time and more chances for a wrong candidate. top_gaps and min_first were not tuned further.",
          "alt": "Score every gap on long rows, batched. The 'div' proposal, comparing at the first token where item and next word differ, gave no gain on longer rows (0.0769 vs 0.0752)."
         },
         {
          "id": "s-pr-try",
          "t": "try/except: a failed row is skipped",
          "k": "check",
          "loc": "Training · Cell 18 = Inference · Cell 11 · probe()",
          "sum": "If scoring a row fails (e.g. out of memory), mark it failed, free memory and continue.",
          "what": "Wraps the scoring call. A failed record has no <code>cand</code>, so the decision falls back to the text-only repair (inference cell 29).",
          "code": "        try:\n            sc = self.score_texts(enc, texts)\n        except Exception as ex:                 # one row must not stop the rest\n            print(\"   probe failed for\", clip_id, repr(ex)[:100], flush=True)\n            free_gpu()\n            rec[\"failed\"] = True\n            return rec",
          "why": "A 30-minute evaluation run must not die on one row; the evaluators run it unattended.",
          "gone": "One out-of-memory row would stop the whole run, and no submission.csv would be written.",
          "change": "Catching only <code>torch.cuda.OutOfMemoryError</code> would let real bugs stop the run: better for debugging, riskier for an unattended run.",
          "alt": "Retry the row with a smaller batch (half the token budget) instead of falling back to the text-only answer; not done, since no row failed.",
          "num": "Failed rows in the inference run: 0 for every model.",
          "say": "If one row fails, it is marked and the run goes on; that row then gets the text-only answer. In the final run no row failed."
         },
         {
          "id": "s-pr-cand2",
          "t": "Extra copies: cand2",
          "k": "step",
          "loc": "Training · Cell 18 = Inference · Cell 11 · probe()",
          "sum": "For the best (item, gap): two or three copies at that gap, or that gap plus one other gap.",
          "what": "After scoring <code>cand</code>, takes the best one and scores variants with extra copies: [bg, bg], [bg, bg, bg], and [bg, g] for each other selected gap.",
          "code": "        rec[\"cand\"] = [[x, g, round(s_, 3)] for (x, g), s_ in zip(cands, sc)]\n        if cands:\n            bi = max(range(len(cands)), key=lambda i: sc[i])\n            bx, bg = cands[bi]\n            extra = [[bg, bg], [bg, bg, bg]] + [[bg, g] for g in sel if g != bg]\n            s2 = self.score_texts(enc, [insert_at(words, bx, gs) for gs in extra])\n            rec[\"cand2\"] = [[bx, gs, round(s_, 3)] for gs, s_ in zip(extra, s2)]\n        return rec",
          "why": "The rule deletes every copy: in simulation 69% of rows lost one copy at one gap, 13% several copies side by side, 8% copies at separate gaps.",
          "gone": "probe_decide could never restore two copies (fold 0: 0.1191 without vs 0.1158 with).",
          "change": "Allowing four or more copies, or three separate gaps, would grow the candidate list; such rows are rare (8% had two or more separate gaps in simulation). Not tested.",
          "alt": "Add the extra copies' gains across the models in ensemble_decide (the next step in author notes); not done.",
          "warn": "Only <code>probe_decide</code> uses cand2; <code>ensemble_decide</code> (the hand-in) ignores it.",
          "say": "For the best filler I also try two or three copies, because the rule deleted every copy."
         }
        ]
       },
       {
        "id": "s-panel",
        "t": "panel · panel_texts",
        "k": "func",
        "loc": "Training · Cell 18 = Inference · Cell 11 · panel(), panel_texts()",
        "sum": "For empty rows: score a fixed list of filler-only texts (seen in training, or one item × 1–6).",
        "what": "<code>panel_texts</code>: every filler-only training transcript of ≤ 8 tokens (each token part of a listed item) plus each listed item repeated 1 to 6 times, sorted. <code>panel</code> scores the whole list for one clip with <code>score_texts</code>.",
        "code": "    @torch.no_grad()\n    def panel(self, clip_id, texts):\n        return [round(x, 3) for x in self.score_texts(self.enc[clip_id][None].to(DEV), texts)]\n\n\ndef panel_texts(train_refs, items):\n    \"\"\"Filler-only transcripts: every one seen in training plus each listed item repeated 1 to 6 times.\"\"\"\n    seen = set()\n    for t in train_refs:\n        toks = [strip_punct(x) for x in t.split()]\n        if toks and len(toks) <= 8 and all(any(x in d.split() for d in items) for x in toks):\n            seen.add(\" \".join(toks))\n    for d in items:\n        for k in range(1, 7):\n            seen.add(\" \".join([d] * k))\n    return sorted(seen)",
        "why": "An empty clean text has no gaps to fill; the answer is one item repeated, so a closed list covers it.",
        "from": "My own design (Beyond the course).",
        "gone": "Empty rows would get the fixed guess हम्म (fold 0: 0.792 vs 0.762 with the panel).",
        "change": "More repeats or more texts: slower, little to gain (counts above 6 are rare).",
        "alt": "Transcribe empty clips freely and keep the filler words: with large-v3-turbo neither that nor the panel beat always हम्म on 86 empty rows (panel 0.772 and 0.820 against 0.764; author run notes, wave 1). Nearest-neighbour vote over audio embeddings: 0.83 to 1.28, worse.",
        "num": "184 texts in the inference run (cell 17).",
        "warn": "In the training notebook <code>PANEL</code> is built from all 900 transcripts, held-out fold included. Every item run of 1–6 copies is in the list anyway, and the prior (cell 25) uses training folds only, so the effect should be small; it was not measured.",
        "say": "For an empty row I score a list of filler-only texts, like हम्म, हम्म हम्म, उम्म, and pick the best with panel_pick."
       }
      ]
     },
     {
      "id": "t-c19",
      "t": "9 · Cell 19 · load_member and fit",
      "k": "stage",
      "loc": "Training · Cell 19 (+ markdown cell 17, §7)",
      "sum": "LoRA r 32 on the decoder of a frozen fp16 Whisper; own training loop on the cached encoder output.",
      "what": "Markdown cell 17 states the plan: frozen encoder (cached once), LoRA on the decoder's attention and feed-forward projections, target = the verbatim transcript after the Hindi prefix, AdamW with 10% linear warm-up and linear decay, clipping at 1.0, mixed precision. <code>load_member</code> builds the model; <code>fit</code> trains the adapter.",
      "code": "from peft import LoraConfig, get_peft_model\nfrom transformers import WhisperForConditionalGeneration, WhisperProcessor\n\n\ndef load_member(m):\n...\n    cfg = LoraConfig(r=m[\"lora_r\"], lora_alpha=2 * m[\"lora_r\"], lora_dropout=0.05, bias=\"none\",\n                     target_modules=r\".*decoder.*\\.(q_proj|v_proj|k_proj|out_proj|fc1|fc2)\")\n    model = get_peft_model(model, cfg)\n...\ndef fit(sc, rows, m, seed):\n    \"\"\"Train the decoder adapter on the given rows, starting from the same initial adapter each time.\"\"\"",
      "why": "What must be learnt is how this dataset <i>writes</i> fillers (हम्म vs हम्म हम्म vs ह्म्म): a decoder habit read off the audio through cross-attention. LoRA keeps 98% of the weights frozen, which suits 900 clips and a T4, and the frozen encoder allows the cache.",
      "from": "Course: LoRA with PEFT (<code>notes/notebooks/hf-repo/contpretrain-peft-quantize.md</code> cell 66: r 16, α 32 on q/v; lecture video L18); mixed precision and warm-up (week-7 / week-8 notebooks); −100 labels (week-7 collator cell 32). A hand-written loop instead of Trainer is my choice (Beyond the course).",
      "gone": "Stock Whisper barely writes fillers (large-v3 wrote 49 of 1,345 in train, zero-shot), so scores would not know this dataset's spelling habits.",
      "change": "Recipe comparisons on held-out folds: r 16 / 3 ep 0.139; r 32 / 5 ep 0.133; r 64 / 8 ep 0.141; LoRA also on 8 encoder layers 0.1335 vs 0.1334 (no gain); ranking-loss phases 0.140 to 0.146 (worse).",
      "alt": "Seq2SeqTrainer with a collator (as in graded assignment 7) would recompute the encoder every step and cannot use the cache; full fine-tuning of the decoder (tried on large-v3-turbo: 0.139 to 0.144).",
      "say": "load_member loads Whisper in fp16, freezes it, and adds LoRA rank 32 to the decoder only. fit trains the adapter with my own loop, because I pass the cached encoder output directly.",
      "ask": [
       [
        "Why only the decoder?",
        "The model must learn how this dataset writes fillers, which is a writing habit in the decoder. LoRA on encoder layers gave no gain, and a frozen encoder lets me cache its output."
       ],
       [
        "Why your own loop and not Trainer?",
        "Trainer would run the whole model, encoder included, at every step. My loop feeds the cached encoder output, so 5 epochs take 6 to 11 minutes."
       ]
      ],
      "c": [
       {
        "id": "l-lm",
        "t": "load_member(m)",
        "k": "func",
        "loc": "Training · Cell 19 · load_member()",
        "sum": "Processor, fp16 base with sdpa, everything frozen, LoRA on the decoder, adapters in fp32, Scorer.",
        "what": "Loads the processor of the OpenAI parent and the base model in fp16 (fused <code>sdpa</code> attention, with a fallback), freezes every weight, wraps the model with a LoRA config, casts the trainable LoRA weights to fp32, moves it to the GPU, wraps it in a Scorer and stores a copy of the initial adapter in <code>sc.init</code>. Prints total and trainable parameter counts.",
        "code": "def load_member(m):\n    proc = WhisperProcessor.from_pretrained(m[\"processor\"])\n    try:\n        model = WhisperForConditionalGeneration.from_pretrained(m[\"base\"], torch_dtype=torch.float16, attn_implementation=\"sdpa\")\n    except Exception:\n        model = WhisperForConditionalGeneration.from_pretrained(m[\"base\"], torch_dtype=torch.float16)\n    for p in model.parameters():\n        p.requires_grad = False\n    cfg = LoraConfig(r=m[\"lora_r\"], lora_alpha=2 * m[\"lora_r\"], lora_dropout=0.05, bias=\"none\",\n                     target_modules=r\".*decoder.*\\.(q_proj|v_proj|k_proj|out_proj|fc1|fc2)\")\n    model = get_peft_model(model, cfg)\n    for n, p in model.named_parameters():\n        if p.requires_grad:\n            p.data = p.data.float()            # adapters in full precision, base weights in half precision\n    model.to(DEV)\n    sc = Scorer(model, proc)\n    sc.init = {n: p.detach().clone().cpu() for n, p in model.named_parameters() if p.requires_grad}\n    n_all = sum(p.numel() for p in model.parameters())\n    n_tr = sum(p.numel() for p in model.parameters() if p.requires_grad)\n    print(\"%s | parameters %.0fM | trainable (LoRA) %.1fM\" % (m[\"name\"], n_all / 1e6, n_tr / 1e6))\n    return sc",
        "why": "fp16 base halves memory; only the small adapter is trained, in fp32 for stable updates.",
        "from": "Course: <code>get_peft_model</code> + <code>LoraConfig</code> (contpretrain notebook cell 66; task-specific-finetuning-lora). <code>from_pretrained</code> with a dtype: course Auto-class usage.",
        "gone": "No model to train or score.",
        "change": "8-bit loading (BitsAndBytes, as in the course LoRA notebook) would save memory but was not needed (peak 9.1 GB of 15 GB). Not tested.",
        "alt": "Load the base in 8-bit with <code>BitsAndBytesConfig</code>, as the course's continued-pretraining notebook does (less memory, slower; not tested). Eager attention instead of sdpa: same result, slower. Full fine-tuning of the decoder: tried on large-v3-turbo, 0.139 to 0.144 against 0.133 (markdown cell 16).",
        "say": "load_member loads the base in half precision, freezes it, adds LoRA to the decoder, and keeps the adapter in full precision.",
        "c": [
         {
          "id": "l-fp16",
          "t": "fp16 base · sdpa · freeze all",
          "k": "step",
          "loc": "Training · Cell 19 · load_member()",
          "sum": "Base weights in half precision with fused attention; every base weight has requires_grad False.",
          "what": "<code>torch_dtype=torch.float16</code> loads the base in fp16. <code>attn_implementation=\"sdpa\"</code> uses PyTorch's fused scaled-dot-product attention; if a checkpoint refuses it, the plain load is used.",
          "code": "    try:\n        model = WhisperForConditionalGeneration.from_pretrained(m[\"base\"], torch_dtype=torch.float16, attn_implementation=\"sdpa\")\n    except Exception:\n        model = WhisperForConditionalGeneration.from_pretrained(m[\"base\"], torch_dtype=torch.float16)\n    for p in model.parameters():\n        p.requires_grad = False",
          "why": "A 1.5B-parameter model in fp16 is about 3 GB instead of 6 GB; frozen weights need no gradients or optimizer state.",
          "gone": "Loading in fp32 would double the base's memory (about 6 GB per large model) and slow training; not tested on the T4.",
          "change": "Eager attention instead of sdpa gives the same results, slower. bf16 is not supported on the T4.",
          "alt": "8-bit loading with BitsAndBytes, as in the course's continued-pretraining notebook: less memory, slower; not tested.",
          "say": "The base is loaded in half precision and completely frozen."
         },
         {
          "id": "l-lora",
          "t": "LoraConfig on the decoder",
          "k": "config",
          "loc": "Training · Cell 19 · load_member() · LoraConfig",
          "sum": "r 32, α 64, dropout 0.05, no bias, regex for decoder q/k/v/out_proj and fc1/fc2.",
          "what": "Each targeted weight W gets a trainable low-rank update: W' = W + (α/r)·B·A, with A (r × d_in) random and B (d_out × r) zero at the start, so training starts exactly at the base model.",
          "code": "    cfg = LoraConfig(r=m[\"lora_r\"], lora_alpha=2 * m[\"lora_r\"], lora_dropout=0.05, bias=\"none\",\n                     target_modules=r\".*decoder.*\\.(q_proj|v_proj|k_proj|out_proj|fc1|fc2)\")\n    model = get_peft_model(model, cfg)",
          "why": "Small number of trainable weights (≈2%) for 900 clips; all decoder projections, including cross-attention, which is how the decoder reads the audio.",
          "gone": "No trainable weights: the model would stay the zero-shot base.",
          "change": "r 16 (3 ep) 0.139, r 32 (5 ep) 0.133, r 64 (8 ep) 0.141 on held-out rows with text.",
          "alt": "LoRA variants such as DoRA or rsLoRA (in PEFT; Beyond the course; not tested), or LoRA on q/v only as in the course notebook (not tested here).",
          "c": [
           {
            "id": "l-rank",
            "t": "r 32 · α 64 · dropout 0.05",
            "k": "config",
            "loc": "Training · Cell 19 · LoraConfig",
            "sum": "Scaling α/r = 64/32 = 2; dropout 0.05 on the LoRA input; bias not trained.",
            "what": "<code>lora_alpha = 2 * lora_r</code>, so the update B·A is multiplied by 2. <code>lora_dropout=0.05</code> drops 5% of the inputs to the LoRA path in training. <code>bias=\"none\"</code>: no bias terms are trained.",
            "code": "    cfg = LoraConfig(r=m[\"lora_r\"], lora_alpha=2 * m[\"lora_r\"], lora_dropout=0.05, bias=\"none\",",
            "why": "α/r = 2 is the same ratio as the course example (r 16, α 32). Seeds 0 and 1 differ in data order and in this dropout.",
            "from": "Course: contpretrain notebook cell 66 (r 16, α 32, dropout 0.05).",
            "gone": "Without dropout: not tested; slightly more overfitting expected on 900 clips.",
            "change": "r 64 with 8 epochs was worse (0.141); r 16 with 3 epochs worse (0.139). α was always 2r; other ratios not tested.",
            "alt": "α = r (scale 1) or α = 4r: not tested. rsLoRA scales by α/√r (Beyond the course)."
           },
           {
            "id": "l-target",
            "t": "target_modules: decoder only",
            "k": "config",
            "loc": "Training · Cell 19 · LoraConfig",
            "sum": "Regex .*decoder.*\\.(q_proj|v_proj|k_proj|out_proj|fc1|fc2): 10 matrices per decoder layer.",
            "what": "PEFT matches the full module name against the regex. Decoder names contain 'decoder'; encoder names ('model.encoder.layers…') do not, so the encoder is untouched. Per decoder layer: self-attention q, k, v, out; cross-attention (<code>encoder_attn</code>) q, k, v, out; fc1, fc2.",
            "code": "                     target_modules=r\".*decoder.*\\.(q_proj|v_proj|k_proj|out_proj|fc1|fc2)\")",
            "why": "Cross-attention is where the decoder reads the audio; the feed-forward layers hold much of what the decoder 'knows' about text. Adapting all of them gave the best held-out score.",
            "from": "Course LoRA targets q_proj/v_proj only (contpretrain cell 66). Wider targets: my sweep.",
            "gone": "An empty match raises an error in PEFT; no adapter.",
            "change": "LoRA on 8 encoder layers as well: 0.1335 vs 0.1334 (no gain) and the cache would no longer be valid during training.",
            "alt": "The course's choice, q_proj and v_proj only (contpretrain cell 66): fewer weights, not tested here. Encoder layers as well: no gain (0.1335 vs 0.1334)."
           }
          ]
         },
         {
          "id": "l-fp32",
          "t": "Adapters fp32 · sc.init",
          "k": "step",
          "loc": "Training · Cell 19 · load_member()",
          "sum": "Trainable LoRA weights cast to fp32; a CPU copy of the untrained adapter kept for every fit().",
          "what": "<code>p.data = p.data.float()</code> for every trainable tensor. <code>sc.init</code> stores the freshly built adapter (A random, B zero).",
          "code": "    for n, p in model.named_parameters():\n        if p.requires_grad:\n            p.data = p.data.float()            # adapters in full precision, base weights in half precision\n    model.to(DEV)\n    sc = Scorer(model, proc)\n    sc.init = {n: p.detach().clone().cpu() for n, p in model.named_parameters() if p.requires_grad}",
          "why": "GradScaler refuses to unscale fp16 gradients, and fp32 keeps tiny Adam updates from rounding to zero. sc.init lets the fold model and the final model start from the same point.",
          "from": "PyTorch AMP behaviour (Beyond the course detail); the course uses Trainer's fp16 flag.",
          "gone": "fp16 adapters: <code>scaler.unscale_</code> raises an error. Without sc.init the final model would continue from the fold model.",
          "change": "Casting the whole model to fp32 would double the base's memory (not tested). Keeping sc.init on the GPU would make resets faster but use GPU memory.",
          "alt": "Trainer with <code>fp16=True</code>, as in the week-7 and week-8 notebooks, handles mixed precision itself, but it runs the full model and cannot use the encoder cache.",
          "say": "The adapter is kept in full precision because the gradient scaler needs fp32 gradients. I also save the untrained adapter so every training run starts fresh."
         },
         {
          "id": "l-count",
          "t": "34,078,720 / 20,447,232 trainable",
          "k": "result",
          "loc": "Training · Cell 19 · load_member() output",
          "sum": "Large: 34.1M of 1,578M (≈2.2%); medium: 20.4M of 784M (≈2.6%).",
          "what": "A LoRA on a d_in × d_out matrix adds r·(d_in + d_out). Large (32 layers, d 1,280, FFN 5,120): 8 attention matrices × 32 × 2,560 = 655,360; fc1 + fc2 = 2 × 32 × 6,400 = 409,600; per layer 1,064,960; × 32 = <b>34,078,720</b>. Medium (24 layers, d 1,024, FFN 4,096): (524,288 + 327,680) × 24 = <b>20,447,232</b>.",
          "from": "Printed by load_member (log: 'parameters 1578M | trainable (LoRA) 34.1M', 784M / 20.4M, 1577M / 34.1M); derivation author notes.",
          "num": "Adapter files: 34,078,720 × 4 bytes = 130 MiB; 20,447,232 × 4 = 78 MiB (inference cell 23).",
          "say": "Rank 32 on ten matrices in each of 32 layers gives 34 million trainable weights, about two percent of the model."
         }
        ]
       },
       {
        "id": "l-fit",
        "t": "fit(sc, rows, m, seed)",
        "k": "func",
        "loc": "Training · Cell 19 · fit()",
        "sum": "Reset the adapter, then 5 epochs: shuffle, batch, teacher-forced CE with −100, accumulate, clip, step.",
        "what": "Copies <code>sc.init</code> back, builds AdamW and a warm-up + linear-decay schedule, and for each epoch shuffles the rows with a seed, builds input and label tensors for each micro-batch, runs the decoder on the cached encoder output, computes cross-entropy, and steps every <code>accum</code> micro-batches. Prints the mean loss per epoch.",
        "code": "def fit(sc, rows, m, seed):\n    \"\"\"Train the decoder adapter on the given rows, starting from the same initial adapter each time.\"\"\"\n    model = sc.model\n...\n    params = [p for p in model.parameters() if p.requires_grad]\n    bs, accum, epochs = m[\"bs\"], m[\"accum\"], m[\"epochs\"]\n    steps = max(1, math.ceil(len(rows) / bs) * epochs // accum)\n    warm = max(1, int(0.1 * steps))\n    opt = torch.optim.AdamW(params, lr=m[\"lr\"], betas=(0.9, 0.98), weight_decay=0.0)\n    sched = torch.optim.lr_scheduler.LambdaLR(opt, lambda s: (s + 1) / warm if s < warm else max(0.0, 1 - (s - warm) / max(1, steps - warm)))\n    scaler = torch.amp.GradScaler(\"cuda\", enabled=DEV.startswith(\"cuda\"))\n    t0 = time.time()\n    for ep in range(epochs):\n        model.train()\n        order = rows[:]\n        random.Random(seed * 100 + ep).shuffle(order)\n...\n        print(\"   epoch %d | loss %.4f | %.1f min\" % (ep, tot / max(1, cnt), (time.time() - t0) / 60), flush=True)",
        "why": "The same loop trains the fold model (719 rows) and the final models (900 rows), so the held-out score measures exactly the recipe used for the final models.",
        "from": "Course: the steps Trainer does for you (week-7 cell 41, week-8 cell 46: fp16, warm-up, linear decay; effective batch). Written by hand here because of the encoder cache.",
        "gone": "No adapter is trained.",
        "change": "Loss falls smoothly in every run (large-v3 final seed 0: 0.300, 0.205, 0.135, 0.086, 0.049). The epoch count was chosen on held-out WER, not on this training loss.",
        "alt": "Hugging Face Trainer / Seq2SeqTrainer (cannot feed the cache); a global step counter for accumulation (cleaner, see accumulation warn).",
        "say": "fit restarts from the untrained adapter, shuffles with a seed, and trains with AdamW, warm-up, fp16, gradient accumulation and clipping, printing the loss per epoch.",
        "ask": [
         [
          "Training loss ends at 0.02 to 0.05. Overfitting?",
          "That is training loss on 900 clips. The rank and epoch count were chosen on held-out folds (r 32, 5 epochs was best), and held-out WER is what I report."
         ],
         [
          "Show me training is stable.",
          "The loss falls every epoch for all three families, with no spike: warm-up over 10%, clipping at 1.0, and a GradScaler for fp16."
         ]
        ],
        "c": [
         {
          "id": "l-reset",
          "t": "Reset to sc.init · seeded shuffle",
          "k": "step",
          "loc": "Training · Cell 19 · fit()",
          "sum": "Every fit starts from the same untrained adapter; data order = Random(seed × 100 + epoch).",
          "what": "Copies the stored initial adapter into the model's trainable weights, then each epoch shuffles a copy of the rows with a seed that depends on the run seed and the epoch.",
          "code": "    with torch.no_grad():\n        for n, p in model.named_parameters():\n            if p.requires_grad:\n                p.copy_(sc.init[n].to(p.device, p.dtype))\n...\n        order = rows[:]\n        random.Random(seed * 100 + ep).shuffle(order)",
          "why": "fit is called twice on the same loaded model (fold model, then final seed 0): the final model must not be trained on top of the fold model. Seeded shuffles make runs repeatable.",
          "gone": "The final model would continue from the fold model (extra epochs on 719 rows).",
          "change": "The same shuffle every epoch would repeat the data order (not tested; slightly worse expected). Seeds 0 and 1 already disagree on about one row in five.",
          "alt": "Reload the model from disk before every fit: same result, slower.",
          "say": "Each training run starts from the same untrained adapter, and the data order depends only on the seed and the epoch."
         },
         {
          "id": "l-sched",
          "t": "Steps · 10% warm-up · linear decay",
          "k": "config",
          "loc": "Training · Cell 19 · fit() · LambdaLR",
          "sum": "steps = ⌈rows/bs⌉ × epochs // accum; lr rises over 10% of steps, then falls linearly to 0.",
          "what": "Final runs: large ⌈900/4⌉ × 5 // 2 = <b>562</b> planned steps, medium ⌈900/8⌉ × 5 = <b>565</b>; warm-up int(0.1 × steps) = 56. Fold runs (719 rows): 450 steps, warm-up 45. Factor: (s + 1)/warm during warm-up, then 1 − (s − warm)/(steps − warm).",
          "code": "    steps = max(1, math.ceil(len(rows) / bs) * epochs // accum)\n    warm = max(1, int(0.1 * steps))\n    sched = torch.optim.lr_scheduler.LambdaLR(opt, lambda s: (s + 1) / warm if s < warm else max(0.0, 1 - (s - warm) / max(1, steps - warm)))",
          "why": "Warm-up protects the freshly initialised adapter and Adam's early moment estimates; linear decay to zero settles the weights at the end.",
          "from": "Course: linear schedule with warm-up, peak·t/W then peak·(T−t)/(T−W) (week-7 cell 41, week-8 cell 46; <code>notes/pyq-quiz2/ANALYSIS.md</code> T6).",
          "gone": "Constant lr 3e-4 from step 0: not tested; a less stable start is expected.",
          "change": "Warm-up share and decay shape were not tuned.",
          "alt": "Cosine decay, or a constant lr after warm-up (both are Trainer options): not tested."
         },
         {
          "id": "l-adamw",
          "t": "AdamW lr 3e-4 · betas (0.9, 0.98)",
          "k": "config",
          "loc": "Training · Cell 19 · fit() · AdamW",
          "sum": "Peak lr 3e-4, β₂ = 0.98, no weight decay, only the LoRA parameters.",
          "what": "AdamW over the trainable parameters only. β₂ = 0.98 (the original Transformer setting) makes the second-moment estimate adapt faster than the default 0.999.",
          "code": "    opt = torch.optim.AdamW(params, lr=m[\"lr\"], betas=(0.9, 0.98), weight_decay=0.0)",
          "why": "LoRA takes a higher lr than full fine-tuning because the adapter starts at zero and is small. Weight decay would pull the adapter back toward zero, which LoRA's small rank already limits.",
          "from": "Course: AdamW is the Trainer default (week-7 notebook uses lr 1e-4 for full fine-tuning). β₂ 0.98 from 'Attention is all you need' (Beyond the course).",
          "gone": "No optimizer.",
          "change": "Other lr values were not tested in the final sweep.",
          "alt": "PyTorch's default β₂ = 0.999, or Adafactor / 8-bit AdamW to save memory: not tested."
         },
         {
          "id": "l-labels",
          "t": "inp / lab: −100, shifted by one",
          "k": "step",
          "loc": "Training · Cell 19 · fit()",
          "sum": "lab[i, len(prefix)−1 : len(q)−1] = q[len(prefix):]; prefix and padding stay −100.",
          "what": "Each sequence = prefix + transcript tokens (cut to fit 448) + EOT. <code>inp</code> is padded with EOT; <code>lab</code> starts as −100 everywhere and gets the next token at each position from the last prefix token to the token before EOT. The logit at position t is trained to predict token t+1.",
          "code": "            seqs = [sc.prefix + sc.text_ids(r[\"ref\"])[: sc.maxlen - len(sc.prefix) - 1] + [sc.eot] for r in chunk]\n            L = max(len(q) for q in seqs)\n            inp = torch.full((len(seqs), L), sc.eot, dtype=torch.long)\n            lab = torch.full((len(seqs), L), -100, dtype=torch.long)\n            for i, q in enumerate(seqs):\n                inp[i, :len(q)] = torch.tensor(q)\n                lab[i, len(sc.prefix) - 1:len(q) - 1] = torch.tensor(q[len(sc.prefix):])",
          "why": "The prefix is fixed, so it is never a target; padding must not count. EOT is a target, so the model learns where the transcript ends, which matters for scoring.",
          "from": "Course: −100 = ignored by the loss (week-7 CTC collator cell 32, week-8 TTS collator cell 38, GA-7 Whisper collator cell 16; <code>DataCollatorForLanguageModeling</code> in pretraining-gpt cell 44).",
          "gone": "The loss would also train on predicting padding and the fixed prefix.",
          "change": "Leaving EOT out of the labels would stop the model learning where the transcript ends, which the score relies on. Labelling the prefix would spend training on fixed tokens. Neither tested.",
          "alt": "A data collator like the course's (−100 on padding; GA-7 cell 16), with the model doing the shift.",
          "say": "Labels are the next token at each position. The start tokens and the padding get −100, so the loss ignores them."
         },
         {
          "id": "l-loss",
          "t": "Cached encoder → logits → CE",
          "k": "step",
          "loc": "Training · Cell 19 · fit()",
          "sum": "Decoder on inp[:, :-1] with the cached encoder output; cross_entropy(ignore_index = −100) in fp32.",
          "what": "The cached encoder outputs of the batch go in as <code>encoder_outputs</code>; logits are cast to fp32 and flattened; the loss is the mean cross-entropy over all labelled tokens of the micro-batch.",
          "code": "            logits = sc.logits(sc.enc_batch([r[\"id\"] for r in chunk]), inp[:, :-1].to(DEV))\n            loss = torch.nn.functional.cross_entropy(logits.float().reshape(-1, logits.shape[-1]), lab[:, :-1].to(DEV).reshape(-1), ignore_index=-100)",
          "why": "Exactly the quantity the scorer sums at inference: training maximises log P(true text | audio).",
          "gone": "No gradient signal.",
          "change": "Loss averaged per clip instead of per token, and filler tokens weighted 4: tried in five-fold runs, no gain on rows with text (0.1311 and 0.1332 vs 0.1277, author run notes wave 5).",
          "alt": "A ranking loss over candidates after plain training (expected-WER or listwise): 0.1398 to 0.1457 against 0.1334 on 418 rows, worse (author run notes wave 2).",
          "say": "The decoder reads the cached audio and the shifted tokens; the loss is cross-entropy on the transcript tokens only."
         },
         {
          "id": "l-accum",
          "t": "Accumulate · unscale · clip · step",
          "k": "step",
          "loc": "Training · Cell 19 · fit()",
          "sum": "scale(loss / accum).backward(); every accum micro-batches: unscale, clip 1.0, step, update, zero.",
          "what": "Gradients of <code>accum</code> micro-batches are added (each loss divided by accum, so the result is an average over the effective batch of 8). Then: unscale the fp16-scaled gradients, clip the norm to 1.0, optimizer step (skipped by the scaler if a gradient overflowed), update the scale, zero the gradients, advance the schedule.",
          "code": "            scaler.scale(loss / accum).backward()\n            if (bi + 1) % accum == 0:\n                scaler.unscale_(opt)\n                torch.nn.utils.clip_grad_norm_(params, 1.0)\n                scaler.step(opt)\n                scaler.update()\n                opt.zero_grad(set_to_none=True)\n                sched.step()",
          "why": "Unscale before clipping, so the clip sees true gradient sizes. GradScaler keeps small fp16 gradients from underflowing.",
          "from": "Course: fp16 mixed precision and gradient accumulation (week-8 notebook cell 46, <code>gradient_accumulation_steps=4</code>); PyTorch AMP order (Beyond the course detail).",
          "gone": "Without clipping: not tested; spikes are possible with lr 3e-4. Without the scaler: fp16 gradients can underflow to zero.",
          "change": "Without accumulation the large models would train with batch 4 (noisier steps); batch 8 in one go needed 13.5 GB. A global step counter would make all 562 planned updates (not tested; tiny effect expected).",
          "alt": "Gradient checkpointing to fit batch 8 directly (slower; not tested).",
          "warn": "The counter <code>bi</code> restarts every epoch. With 225 micro-batches per epoch (final large runs) the last one is not stepped in its epoch; its gradient stays in .grad and joins the next epoch's first update (unused after the last epoch). So a run makes 560 updates, not the 562 planned, and the last step uses 0.6% of the peak lr instead of 0.2%. Harmless; a global step counter would be cleaner. Fold runs (180 micro-batches) and the medium model (accum 1) are not affected.",
          "say": "Two micro-batches of four make one update of eight. Before each step I unscale the gradients, clip them to norm 1, and then step."
         }
        ]
       }
      ]
     },
     {
      "id": "t-c21",
      "t": "10 · Cell 21 · Loop over 3 families",
      "k": "stage",
      "loc": "Training · Cell 21 (+ markdown cell 20)",
      "sum": "Per family: cache encoder, fold model + held-out scoring, final models on all 900 (2 seeds), merge, save.",
      "what": "For each member: load it, cache the encoder output of all 1,000 clips, train a fold model on the 719 training rows and score fold 0 (free transcripts of all 181 rows; full candidate scoring of 90 rows; the panel for the 16 empty rows), then train one final adapter per seed on all 900 clips, merge it into the base weights, check a score before and after merging, and save the merged model. Finally writes <code>members.json</code> and <code>validation.json</code>.",
      "code": "all_ids = [r[\"id\"] for r in train_rows] + [r[\"id\"] for r in test_rows]\nPANEL = panel_texts(train_refs, ITEMS)\nprobe_rows = [r for r in va_rows if r[\"item\"]]\nrandom.Random(77 + VAL_FOLD).shuffle(probe_rows)\nprobe_rows = probe_rows[:PROBE_VAL_ROWS]\n...\nfor m in MEMBERS:\n...\n    sc = load_member(m)\n    sc.cache_encoder(all_ids, AUDIO_PATH)\n...\n    fit(sc, tr_rows, m, SEED)\n    hyp = sc.greedy([r[\"id\"] for r in va_rows])\n...\n    for k, seed in enumerate(m.get(\"seeds\", [SEED])):\n...\n        fit(sc, train_rows, m, seed)\n...\n        merged = sc.model.float().merge_and_unload().half()          # fold the adapter into the base weights\n...\n        merged.save_pretrained(out_dir, safe_serialization=True)",
      "why": "One loop runs the same recipe for every family, so the held-out fold measures exactly what the final models are. Models are handled one at a time so each fits on one T4.",
      "from": "My own pipeline. Course parallels: train on a split, evaluate on held-out data, save the model (week-7 notebook; <code>save_pretrained</code> / Hub upload in the course notebooks).",
      "gone": "No models, no held-out scores.",
      "change": "Seeds: one per family (three models) vs two per family (six models): five-fold 0.179 vs 0.174.",
      "alt": "One Kaggle session per family (how the first run that produced the three hand-in adapters was done).",
      "num": "Per family: 49.1 / 30.5 / 49.6 min. Cache 4.1 / 2.8 / 4.7 min. Fold-model pooled WER 0.283 / 0.302 / 0.296. Final losses (seed 0): 0.300 → 0.049, 0.282 → 0.020, 0.276 → 0.033; seed 1 ends 0.046 / 0.019 / 0.030.",
      "warn": "This run made the <b>six merged models</b> (J2). The three adapters the hand-in inference loads come from the first run of the same procedure, in three separate Kaggle sessions. It is not true that this cell produced them.",
      "say": "For each model: cache the encoder, train a fold model and test it on fold 0, then train the final models on all 900 clips, merge the adapter into the weights, check a score before and after, and save.",
      "ask": [
       [
        "Why does the fold model transcribe so badly (0.28 pooled WER) if the method works?",
        "Free transcription must get every word right. Scoring only chooses among texts that differ by one filler, and the clean text already gives the other words. That gap is my evidence for the scorer."
       ],
       [
        "Why merge the adapter?",
        "So the saved model loads like any Whisper model, with no PEFT needed. The hand-in instead keeps unmerged adapters, which are smaller (130 MB vs 2.9 GB)."
       ]
      ],
      "c": [
       {
        "id": "lp-setup",
        "t": "Setup: PANEL, 90 probe rows",
        "k": "step",
        "loc": "Training · Cell 21 · setup",
        "sum": "Panel texts, 90 random held-out rows for full scoring, result stores VAL and SAVED.",
        "what": "<code>all_ids</code>: every train and test clip. <code>probe_rows</code>: the held-out rows with an item, shuffled with <code>Random(77 + VAL_FOLD)</code>, first 90 kept.",
        "code": "all_ids = [r[\"id\"] for r in train_rows] + [r[\"id\"] for r in test_rows]\nPANEL = panel_texts(train_refs, ITEMS)\nprobe_rows = [r for r in va_rows if r[\"item\"]]\nrandom.Random(77 + VAL_FOLD).shuffle(probe_rows)\nprobe_rows = probe_rows[:PROBE_VAL_ROWS]\nVAL = {}                 # model name -> held-out results\nSAVED = []               # names of the saved final models, in the order inference will load them\nos.makedirs(HUB_DIR, exist_ok=True)",
        "why": "The same 90 rows for every family, so the three models' records can be added row by row in cell 23.",
        "gone": "Cell 23 could not compare or combine the models on common rows.",
        "change": "Probing all 181 held-out rows would narrow the fold-0 estimate but about double the probe time; the five-fold runs probe every row (808 with text).",
        "alt": "Choose the probe rows by group (empty / damaged / short / long) instead of at random: not done.",
        "say": "The same ninety held-out rows are scored by every model, so I can add their scores later."
       },
       {
        "id": "lp-cache",
        "t": "Load + cache all 1,000 clips",
        "k": "step",
        "loc": "Training · Cell 21 · load_member, cache_encoder",
        "sum": "Train and test clips are encoded once per family (4.1 / 2.8 / 4.7 min).",
        "what": "<code>load_member(m)</code> then <code>sc.cache_encoder(all_ids, AUDIO_PATH)</code>. Test clips are included; a test row's clean text is used for the merge check.",
        "code": "    sc = load_member(m)\n    sc.cache_encoder(all_ids, AUDIO_PATH)\n    print(\"   encoder outputs cached for %d clips (%.1f min)\" % (len(sc.enc), (time.time() - t_m) / 60))",
        "why": "One cache serves the fold model, both final seeds and all scoring of this family.",
        "gone": "Every epoch and every candidate would re-run the encoder, about half of the model.",
        "change": "Caching only the training clips would need a second encoder pass for the test row used in the merge check.",
        "alt": "Save the cache to disk and reuse it in later sessions: not done.",
        "num": "Printed 'encoder outputs cached for 1000 clips' (4.1 / 2.8 / 4.7 min)."
       },
       {
        "id": "lp-fold",
        "t": "Fold model: train on 719, test fold 0",
        "k": "step",
        "loc": "Training · Cell 21 · held-out fold",
        "sum": "fit on training folds; greedy transcripts of 181 rows; probe 90 rows; panel for 16 empty rows.",
        "what": "Trains with <code>SEED</code> on <code>tr_rows</code>, transcribes all held-out rows freely, probes the 90 rows (with <code>orig</code>, so the true original is scored too as <code>S_true</code>), and scores the panel for every held-out row whose simulated clean text is empty.",
        "code": "    fit(sc, tr_rows, m, SEED)\n    hyp = sc.greedy([r[\"id\"] for r in va_rows])\n    e = sum(edit_ops(r[\"ref\"].split(), hyp[r[\"id\"]].split()) for r in va_rows)\n    n = sum(len(r[\"ref\"].split()) for r in va_rows)\n    recs = {}\n    for r in probe_rows:\n        recs[r[\"id\"]] = sc.probe(r[\"id\"], r[\"clean\"], restorer_val, ITEMS, orig=r[\"ref\"])\n    pan = {r[\"id\"]: sc.panel(r[\"id\"], PANEL) for r in va_rows if r[\"item\"] and not r[\"clean\"]}\n    VAL[m[\"name\"]] = {\"transcript_wer\": e / n, \"recs\": recs, \"panel\": pan, \"hyp\": hyp}",
        "why": "The only honest score of the recipe in this notebook; the final models have none of their own.",
        "gone": "No held-out score in this notebook; cells 23 and 25 would have nothing to show.",
        "change": "Holding out another fold gives other numbers (fold 0 is the easiest); the five-fold runs average all five (0.179 for three models).",
        "alt": "Run all five folds here (about 5 times the fold-model time per family); done separately.",
        "num": "Fold-model training losses end at 0.0485 / 0.0193 / 0.0328 (5.4 to 8.7 min).",
        "c": [
         {
          "id": "lp-greedy",
          "t": "Free transcription: 0.283–0.302",
          "k": "result",
          "loc": "Training · Cell 21 · output",
          "sum": "Held-out pooled WER of free transcripts: 0.283 / 0.302 / 0.296.",
          "what": "Pooled WER (total edits / total words) of greedy transcripts on the 181 held-out clips, after fine-tuning.",
          "from": "Training cell 21 output.",
          "say": "Even after fine-tuning, free transcription gets 28 to 30 percent of the words wrong. Choosing among candidates gets about 0.10 to 0.12 per clip on the same fold."
         },
         {
          "id": "lp-probe",
          "t": "probe 90 rows · panel 16 empty",
          "k": "step",
          "loc": "Training · Cell 21 · held-out fold",
          "sum": "Full candidate records for 90 held-out rows and panel scores for 16 empty ones, stored in VAL.",
          "what": "Printed for each family: 'rows scored 90 | empty rows scored 16'. These records feed cells 23 and 25.",
          "why": "The decision rules are evaluated on these stored scores, so cell 23 needs no GPU.",
          "gone": "Cell 23's tables and the rule ablation would be empty.",
          "change": "Fewer probed rows would make the fold-0 numbers noisier; more would cost probe time.",
          "alt": "Store records for every held-out row and decide later, as the five-fold runs do.",
          "num": "6 of the 90 probed rows are empty, so 84 rows with text get full candidate scores."
         }
        ]
       },
       {
        "id": "lp-final",
        "t": "Final models: all 900, two seeds",
        "k": "step",
        "loc": "Training · Cell 21 · final models",
        "sum": "One adapter per seed on all 900 clips; a merged model has no adapter, so seed 1 reloads the base.",
        "what": "For seed 0 the already-loaded model is reused (fit resets the adapter); for seed 1 the base is loaded again and given the saved encoder cache. Names: <code>whisper-large-v3</code>, <code>whisper-large-v3-s1</code>, and so on.",
        "code": "    enc_cache = sc.enc\n    ref_id = test_rows[0][\"id\"] if test_rows[0][\"clean\"] else next(r[\"id\"] for r in test_rows if r[\"clean\"])\n    ref_text = next(r[\"clean\"] for r in test_rows if r[\"id\"] == ref_id)\n    for k, seed in enumerate(m.get(\"seeds\", [SEED])):\n        if k > 0:                                   # a merged model has no adapter left: load the base model again\n            sc.model = None\n            del sc\n            free_gpu()\n            sc = load_member(m)\n            sc.enc = enc_cache\n        name = m[\"name\"] if k == 0 else \"%s-s%d\" % (m[\"name\"], seed)\n        print(\"   training the final adapter on all %d clips (seed %d)\" % (len(train_rows), seed))\n        fit(sc, train_rows, m, seed)",
        "why": "All 900 clips give the most data; the recipe was validated on the fold. Two seeds disagree on about one row in five (mostly which filler), so the six-model inference adds both.",
        "gone": "No final models, only fold models trained on 719 clips.",
        "change": "One seed per family instead of two gives the three-model set (five-fold 0.179 against 0.174 for six).",
        "alt": "Average the two seeds' adapters into one model (weight averaging; Beyond the course; not tested).",
        "num": "Final losses seed 0: 0.300 → 0.049 / 0.282 → 0.020 / 0.276 → 0.033 (10.6 / 6.7 / 10.8 min).",
        "c": [
         {
          "id": "lp-merge",
          "t": "merge_and_unload: fp32, then fp16",
          "k": "step",
          "loc": "Training · Cell 21 · merge",
          "sum": "W' = W + 2·B·A computed in fp32, then cast to fp16; a score checked before and after.",
          "what": "<code>.float()</code> casts the whole PEFT model to fp32, <code>merge_and_unload()</code> folds each adapter into its weight and removes the PEFT wrappers, <code>.half()</code> returns to fp16. The clean text of one test row is scored before and after.",
          "code": "        before = sc.score_texts(sc.enc[ref_id][None].to(DEV), [ref_text])[0]\n        merged = sc.model.float().merge_and_unload().half()          # fold the adapter into the base weights\n        sc.model = merged\n        after = sc.score_texts(sc.enc[ref_id][None].to(DEV), [ref_text])[0]",
          "why": "Merging in fp32 avoids adding a small update to an fp16 weight with rounding; the check proves the merged model scores like the adapter model.",
          "gone": "Without merging, the saved folder would need PEFT and the base model to load, like the three hand-in adapters.",
          "change": "Merging directly in fp16 would round the small update into fp16 weights; not compared. The fp32 route moved one sentence's score by at most 0.034.",
          "alt": "Save the unmerged adapter instead (130 MB, the hand-in route).",
          "num": "Before / after: −13.814 / −13.806 and −12.126 / −12.117 (large-v3), −23.108 / −23.114 and −19.578 / −19.612 (medium), −13.806 / −13.826 and −15.163 / −15.130 (Hindi large-v2). Largest change 0.034: fp16 rounding.",
          "say": "I merge the adapter into the weights in full precision, go back to half precision, and check that one sentence's score barely moves."
         },
         {
          "id": "lp-save",
          "t": "save_pretrained + processor",
          "k": "step",
          "loc": "Training · Cell 21 · save",
          "sum": "Merged model (safetensors) and processor files saved to HUB_DIR/name; name added to SAVED.",
          "what": "Saves config, generation config, <code>model.safetensors</code>, tokenizer and processor files, so the folder loads with <code>from_pretrained</code> alone.",
          "code": "        out_dir = os.path.join(HUB_DIR, name)\n        merged.save_pretrained(out_dir, safe_serialization=True)\n        sc.proc.save_pretrained(out_dir)",
          "why": "The course requires the repo to hold everything needed to load the model and run inference (weights, config, tokenizer, processor; course grading document).",
          "gone": "Nothing to upload, and inference could not load the models.",
          "change": "<code>safe_serialization=False</code> would write a pickle-based .bin file, which is less safe to load; not used.",
          "alt": "<code>push_to_hub()</code> straight from the notebook with the secret attached.",
          "num": "2.88 GB per large model, 1.43 GB for medium (model.safetensors 2,944 / 1,457 MB).",
          "say": "Each merged model is saved with its processor, so it loads like any Whisper model."
         }
        ]
       },
       {
        "id": "lp-json",
        "t": "members.json · validation.json",
        "k": "data",
        "loc": "Training · Cell 21 · end",
        "sum": "Names of the saved models in load order + config; held-out records for later analysis.",
        "what": "<code>members.json</code> = {members: SAVED (six names), config: MEMBERS, seed}. <code>validation.json</code> = per family the transcript WER, the probe records and the panel scores.",
        "code": "with open(os.path.join(HUB_DIR, \"members.json\"), \"w\") as f:\n    json.dump({\"members\": SAVED, \"config\": MEMBERS, \"seed\": SEED}, f, indent=1)",
        "why": "The six-model inference reads members.json to know which folders to load and in which order.",
        "warn": "The hand-in inference reads a <i>different</i> file, <code>first-three-models/members.json</code>: one dict per adapter (name, base, processor) plus a recipe line, written by the upload notebook <code>disfluency-restoration-upload-first-three</code> (local copy in run log)."
       }
      ]
     },
     {
      "id": "t-c23",
      "t": "11 · Cell 23 · Experiments, ablation",
      "k": "stage",
      "loc": "Training · Cell 23 (+ markdown cell 22, §8)",
      "sum": "Fold 0, 84 rows: copy 0.182, text 0.156, single models 0.113–0.123, three added 0.098; rule ablation.",
      "what": "Markdown cell 22 states the decision rule: rows of up to 8 words always take the best insertion; longer rows only if it beats the unchanged text; extra copies only when they clearly raise the score. Cell 23 evaluates every model and the sum of the three on the 84 held-out rows that all models scored, then ablates the rule on the first model.",
      "code": "names = [m[\"name\"] for m in MEMBERS]\nscored = [r for r in probe_rows if all(r[\"id\"] in VAL[n][\"recs\"] and not VAL[n][\"recs\"][r[\"id\"]].get(\"failed\") for n in names) and r[\"clean\"]]\nprint(\"held-out rows with full candidate scores:\", len(scored))\nreport(\"unchanged clean text\", lambda r: r[\"clean\"], scored)\nreport(\"text-only repair\", lambda r: text_only(r[\"clean\"], restorer_val), scored)\nfor n in names:\n    report(n, lambda r, n=n: probe_decide(VAL[n][\"recs\"][r[\"id\"]]), scored)\nif len(names) > 1:\n    report(\"all models, scores added\", lambda r: ensemble_decide([VAL[n][\"recs\"][r[\"id\"]] for n in names]), scored)\n\nprint(\"\\nAblation of the decision rule (first model):\")\nn0 = names[0]\nfor label, kw in ((\"insert only if it beats the unchanged text\", dict(short_words=0)),\n                  (\"short rows always insert (rule used)\", dict()),\n                  (\"always insert, any length\", dict(tau_long=-1e9)),\n                  (\"no extra copies\", dict(tau2=1e9)),\n                  (\"extra copies when they gain more than 1\", dict(tau2=1.0))):\n    report(\"  \" + label, lambda r, kw=kw: probe_decide(VAL[n0][\"recs\"][r[\"id\"]], **kw), scored)",
      "why": "Shows, on rows the models never saw, that audio scoring beats the text-only baseline and that adding three models beats each alone; the ablation shows what each part of the rule does.",
      "from": "My own experiments. Ablation as a method: standard ML practice (Beyond the course).",
      "gone": "No evidence on screen that the models help.",
      "change": "These rows exclude empty rows (which cost about 0.7 each) and fold 0 is an easy fold, so the numbers are lower than the five-fold 0.179.",
      "alt": "Probing all 181 held-out rows would narrow the estimate; done in the five-fold runs (808 rows with text).",
      "say": "On 84 held-out rows: copying 0.182, text-only 0.156, each model 0.113 to 0.123, and the three added 0.098. On short rows the ensemble goes from 0.444 to 0.194.",
      "ask": [
       [
        "Why are these numbers so much lower than 0.179?",
        "These 84 rows have no empty rows, which cost about 0.7 each, and fold 0 is an easy fold. The five-fold 0.179 covers all 894 clips."
       ]
      ],
      "c": [
       {
        "id": "x-table",
        "t": "Fold 0: 0.1823 → 0.0977",
        "k": "result",
        "loc": "Training · Cell 23 output",
        "sum": "Copy 0.1823 · text 0.1564 · large-v3 0.1158 · medium 0.1225 · large-v2 0.1132 · added 0.0977.",
        "what": "Per-clip WER on 84 held-out rows with full candidate scores. Short rows (≤ 4 words, n 12): copy 0.444, text 0.444, models 0.257 / 0.278 / 0.236, added <b>0.194</b>. Damaged rows (n 14): copy 0.282, text 0.126, added 0.095. Longer rows (n 58): copy 0.104, added 0.078.",
        "from": "Training cell 23 output (run log).",
        "say": "Adding the three models gives 0.098, better than any single model, and most of the gain is on short rows."
       },
       {
        "id": "x-abl",
        "t": "Ablation: 0.1096 vs rule 0.1158",
        "k": "result",
        "loc": "Training · Cell 23 output",
        "sum": "large-v3: beats-unchanged-only 0.1096; rule used 0.1158; always 0.1202; no copies 0.1191; τ2=1 0.1162.",
        "what": "The five rule variants on the first model (large-v3), same 84 rows.",
        "from": "Training cell 23 output.",
        "warn": "Your own table shows a better rule on this fold (0.1096). The difference, 0.006 on 84 rows, is about half a row. The rule was chosen earlier on 418 held-out rows over five folds, where 'short rows always insert' was best, and it has a reason (a missing item always costs a word).",
        "say": "On this one fold a stricter rule looks slightly better, but that is half a row. I chose the rule on 418 rows over five folds, so I kept it.",
        "ask": [
         [
          "Your own table says another rule is better. Why keep yours?",
          "0.006 on 84 rows is about half a row. The rule was chosen on 418 rows over five folds, and it has a reason: on a short row omitting the item always costs a word."
         ]
        ]
       }
      ]
     },
     {
      "id": "t-c25",
      "t": "12 · Cell 25 · Error analysis",
      "k": "stage",
      "loc": "Training · Cell 25 (+ markdown cell 26)",
      "sum": "Which fillers the model hears, empty-row panel vs always हम्म, and the six worst held-out rows.",
      "what": "Three analyses on fold 0. (1) For rows without word repair: how often large-v3 scores the true original above the unchanged text, by deleted item. (2) Empty rows: always the most common filler vs the panel with the prior (built from training folds only). (3) The six worst rows of the three-model decision. Markdown cell 26 reads the results and lists the limitations.",
      "code": "n0 = names[0]\n# 1. does the model prefer the true original over the unchanged text, per deleted item?\nby = defaultdict(list)\nfor r in scored:\n    q = VAL[n0][\"recs\"][r[\"id\"]]\n    if \"S_true\" in q and \"base\" not in q:\n        by[r[\"item\"]].append(q[\"S_true\"] > q[\"S0\"])\n...\n# 2. empty rows: which filler-only transcript does the panel pick?\nprior = Counter()\nfor t in [r[\"ref\"] for r in tr_rows]:\n    toks = [strip_punct(x) for x in t.split()]\n    if toks and is_item_run(toks, ITEMS):\n        prior[\" \".join(toks)] += 1\n...\n# 3. a few rows the pipeline still gets wrong\ndecide = (lambda r: ensemble_decide([VAL[n][\"recs\"][r[\"id\"]] for n in names])) if len(names) > 1 else (lambda r: probe_decide(VAL[n0][\"recs\"][r[\"id\"]]))\nbad = sorted(scored, key=lambda r: -row_wer(r[\"ref\"], decide(r)))[:6]",
      "why": "Shows where the remaining error is: the models hear that there is a filler, but the spelling chosen by the transcriber is the hard part.",
      "from": "My own analysis.",
      "gone": "No insight into what to fix next.",
      "change": "Five-fold version: on one-place rows the best candidate had the true gap in 94% but the true item in only 41% (author run notes 'Where the remaining error is').",
      "alt": "A filler classifier from audio features (no signal: nearest-neighbour vote 0.25 to 0.46 vs majority 0.38).",
      "warn": "Markdown cell 26 says 'one held-out fold of 180 clips'; the run printed 181 held-out rows.",
      "say": "Large-v3 prefers the true original 61% of the time. Clear sounds like हूं हूं are easy; short hesitations like अह are hard. The worst errors are the right sound in the wrong spelling.",
      "ask": [
       [
        "What limits the method most?",
        "The spelling of lone fillers. The models get the number of words right much more often than the spelling, which is the transcriber's habit."
       ]
      ],
      "c": [
       {
        "id": "e-true",
        "t": "True original preferred: 0.61",
        "k": "result",
        "loc": "Training · Cell 25 output",
        "sum": "All 74 rows: 0.61. हम्म 0.71 (17), हां 0.67 (9), हूं हूं 0.78 (9), अह 0.56 (9), अ अ 0.40 (5).",
        "what": "Share of rows where large-v3's score of the true original beats S0, by deleted item (rows with word repair excluded). Also उह 0.67 (6), उम्म 1.00 (3), अम्म 0.00 (3).",
        "from": "Training cell 25 output.",
        "say": "Clear backchannels are easy; short hesitation sounds like अह are often confused."
       },
       {
        "id": "e-empty",
        "t": "Empty rows: panel 0.762 vs 0.792",
        "k": "result",
        "loc": "Training · Cell 25 output",
        "sum": "16 empty held-out rows: always the most common filler 0.792; filler panel with prior 0.762.",
        "what": "The panel (three models' mean score + log prior from training folds) is a little better than always writing हम्म.",
        "from": "Training cell 25 output. Five-fold, leak-free: always हम्म 0.764; one model 0.67 to 0.75 (author run notes wave 5).",
        "say": "Empty rows stay the hardest group: the clip is only a backchannel, and its spelling depends on the transcriber."
       },
       {
        "id": "e-worst",
        "t": "Worst rows: same sound, wrong spelling",
        "k": "result",
        "loc": "Training · Cell 25 output",
        "sum": "जी हम्म → जी उम्म; जी जी आँ → जी जी हां; उम्म हम्म उम्म → उम्म उम्म हम्म.",
        "what": "The six worst held-out rows (three-model decision). The worst: deleted item हां in 'हां हां हां हां हां ह हां हां हम', predicted 'हम्म ह हम' (row WER 0.78), a row that lost seven copies.",
        "from": "Training cell 25 output.",
        "say": "Most errors are a filler with the right sound but another spelling, or a filler in the wrong place."
       }
      ]
     },
     {
      "id": "t-c28",
      "t": "13 · Cell 28 · Files and Hub upload",
      "k": "stage",
      "loc": "Training · Cell 28 (+ markdown cell 27, §10)",
      "sum": "Lists saved files; reads HF_TOKEN from Kaggle secrets; uploads HUB_DIR to the Hub if a token exists.",
      "what": "Prints every saved file over 1 MB and every JSON. Reads the token from the Kaggle secret <code>HF_TOKEN</code> (never printed). With a token: create the repo if needed and <code>upload_folder</code>. Without: print 'Upload skipped' and leave the models in the notebook output.",
      "code": "token = None\ntry:\n    from kaggle_secrets import UserSecretsClient\n    token = UserSecretsClient().get_secret(\"HF_TOKEN\")\nexcept Exception as ex:\n    print(\"No HF_TOKEN secret available here:\", type(ex).__name__)\nif token:\n    from huggingface_hub import HfApi\n    api = HfApi(token=token)\n    api.create_repo(HUB_REPO, repo_type=\"model\", exist_ok=True)\n    api.upload_folder(folder_path=HUB_DIR, repo_id=HUB_REPO, repo_type=\"model\",\n                      commit_message=\"Fine-tuned Whisper models for disfluency restoration\")\n    print(\"uploaded to https://huggingface.co/\" + HUB_REPO)\nelse:\n    print(\"Upload skipped. The models are in\", HUB_DIR, \"(notebook output).\")",
      "why": "The course requires the model on a public Hub repo, loaded by the inference notebook. A secret keeps the token out of the notebook.",
      "from": "Course hand-in (course grading document 'Hugging Face Model Repository'); <code>huggingface_hub</code> HfApi (course notebooks push to the Hub with <code>notebook_login()</code>).",
      "gone": "The models would stay in the Kaggle output only; the evaluators load from the Hub.",
      "change": "<code>push_to_hub</code> per model would do the same; one <code>upload_folder</code> keeps one commit.",
      "alt": "A separate upload notebook that attaches this run's output (what actually happened, see child).",
      "num": "Files: six model.safetensors (2,944 / 1,457 / 2,944 MB, two of each) + configs + members.json, 14.4 GB. Printed 'No HF_TOKEN secret available here: ConnectionError' and 'Upload skipped'.",
      "warn": "Markdown cell 27 says inference.ipynb 'reads that file [members.json] and loads every listed model'. That describes the six-model inference (J2). The hand-in inference loads <code>first-three-models/members.json</code> (the three adapters of the first run). The ZIP copy's section 10 says this; the Kaggle copy predates it, so say it aloud.",
      "say": "The token is a Kaggle secret and is never printed. This run had no secret, so it saved the models as output, and a short upload notebook pushed them with the secret.",
      "ask": [
       [
        "Your notebook prints 'Upload skipped'. How did the models get to the Hub?",
        "This run was started without the HF_TOKEN secret, so the models stayed in the notebook output. A short upload notebook attached that output and pushed it with the secret. The three adapters were pushed by disfluency-restoration-upload-first-three."
       ]
      ],
      "c": [
       {
        "id": "u-list",
        "t": "Saved: six merged models, 14.4 GB",
        "k": "result",
        "loc": "Training · Cell 28 output",
        "sum": "whisper-large-v3, -s1, whisper-hindi-medium, -s1, whisper-hindi-large-v2, -s1 + members.json.",
        "what": "Each folder: config.json, generation_config.json, model.safetensors, processor_config.json, tokenizer.json, tokenizer_config.json.",
        "from": "Training cell 28 output.",
        "say": "Six merged models were saved: two seeds of each family."
       },
       {
        "id": "u-skip",
        "t": "HF_TOKEN secret · upload skipped",
        "k": "check",
        "loc": "Training · Cell 28",
        "sum": "The token is read from Kaggle secrets and never printed; this run had none, so no upload.",
        "what": "<code>UserSecretsClient().get_secret(\"HF_TOKEN\")</code> raised (printed: ConnectionError), <code>token</code> stayed None, and the cell took the 'Upload skipped' branch.",
        "code": "    token = UserSecretsClient().get_secret(\"HF_TOKEN\")\nexcept Exception as ex:\n    print(\"No HF_TOKEN secret available here:\", type(ex).__name__)",
        "why": "A missing secret must not crash a 2-hour run; the models are kept as output instead.",
        "gone": "Without try/except, a run without the secret would end with an error after two hours instead of finishing cleanly.",
        "change": "Attaching the HF_TOKEN secret before the run would have uploaded the six models from this notebook directly.",
        "alt": "<code>notebook_login()</code>, as in the course notebooks, for interactive runs; a secret suits unattended runs.",
        "warn": "The upload of these six models was a separate step (upload notebook with the secret; author notes). Do not claim this cell uploaded them.",
        "say": "No secret was attached to this run, so the upload was skipped safely and done in a separate step."
       },
       {
        "id": "u-prov",
        "t": "Provenance sentence (say it)",
        "k": "decision",
        "loc": "Training · end of notebook",
        "sum": "The 3 hand-in adapters = first run of this procedure in 3 Kaggle sessions; this run = 6 merged models.",
        "what": "Say at the end of the training notebook: 'My repo holds two sets of models, both made with this training procedure. The folder <code>first-three-models</code> holds three LoRA adapters, one per family, from my first run of this procedure on all 900 clips, which ran as three separate Kaggle sessions. The six merged models at the top of the repo come from the run of this notebook itself. The inference notebook loads the three adapters, because that set scored better on both boards.'",
        "why": "It is the true link between the notebook shown and the weights that made the score.",
        "from": "author notes.",
        "gone": "The examiner may think the training notebook made the submitted models, which is not true.",
        "alt": "None: this is a fact to state, not a choice.",
        "warn": "It is not true that this notebook produced the three adapters.",
        "say": "The three adapters my inference loads are from my first run of the same procedure, in three separate Kaggle sessions. This notebook's own run made the six merged models, my other final.",
        "ask": [
         [
          "Your training notebook didn't make the models the inference loads?",
          "Right. They come from my first run of the same procedure, in three Kaggle sessions, saved as unmerged adapters. That run used the script form whose loop is line for line this fit. This notebook's run made the six merged models."
         ]
        ]
       }
      ]
     },
     {
      "id": "t-c30",
      "t": "14 · Cell 30 · Total run time",
      "k": "stage",
      "loc": "Training · Cell 30 (+ markdown cell 29, §11)",
      "sum": "Prints the total run time: 129.9 min on one T4, no error.",
      "what": "Prints minutes since <code>T_START</code>. Markdown cell 29 says that <code>submission.csv</code> is written by the inference notebook, which loads the models from the Hub and applies the validated decision rule.",
      "code": "print(\"total run time: %.1f min\" % ((time.time() - T_START) / 60))",
      "why": "Shows that the whole procedure (three families, fold models, six final models) fits one Kaggle session (12 h limit) with room to spare.",
      "from": "Course evaluation condition 8: run within the compute and time limits (course grading document).",
      "gone": "Nothing breaks; the time evidence disappears.",
      "change": "Printing only. Removing it changes nothing except the proof that the run fits Kaggle's session limit.",
      "alt": "<code>%%time</code> on each cell, or the run time Kaggle shows for the notebook version.",
      "num": "total run time: 129.9 min.",
      "say": "The whole training notebook ran in 130 minutes on one T4.",
      "ask": [
       [
        "Why is submission.csv not made here?",
        "The course asked for a separate inference notebook that loads the model from the Hub; the evaluators run only that one, with no training allowed during evaluation."
       ]
      ]
     }
    ]
   },
   {
    "id": "infer",
    "t": "Inference notebook · three models",
    "k": "stage",
    "loc": "Kaggle disfluency-restoration-inference-three-models v2 = the ZIP's inference.ipynb (10 code cells)",
    "sum": "Loads 3 adapters from the Hub, scores every test row, decides, writes submission.csv. 30.2 min. J1.",
    "what": "The notebook that made the leaderboard score (final J1). It trains nothing: it downloads the three LoRA adapters from Hub folder <code>first-three-models/</code>, attaches each to its public base model, scores the candidates of all 100 test rows, applies the validated decision rule, and writes <code>submission.csv</code> plus two alternative files. Same 10 code cells as the ZIP's <code>inference.ipynb</code>; only text cells were reworded.",
    "why": "The evaluators run only this notebook, top to bottom, loading the model from the Hub; training during evaluation is not allowed.",
    "from": "Course hand-in and evaluation conditions (course grading document); author notes.",
    "gone": "No submission.",
    "change": "The six-model inference (merged models, both seeds) was the other final, J2: private 0.23442.",
    "alt": "One notebook with training inside (forbidden during evaluation; hours instead of 30 minutes).",
    "num": "Public 0.11183, private 0.20634 (rank 30 of 135). submission.csv byte-identical to the ZIP's.",
    "warn": "The adapters it loads were trained by the first run of the training procedure in three separate Kaggle sessions, not by nppe2-train-six-r1.",
    "say": "The inference notebook downloads my three adapters, scores the candidates of every test row, applies the rule I validated, and writes submission.csv. It made my leaderboard score.",
    "ask": [
     [
      "Why two notebooks? Shouldn't it be one?",
      "The course asked for train.ipynb and inference.ipynb separately. The evaluators run only inference, with no training allowed, loading the model from the Hub."
     ]
    ],
    "c": [
     {
      "id": "i-md0",
      "t": "Md 0 · What the notebook says",
      "k": "stage",
      "loc": "Inference · Cell 0 (markdown)",
      "sum": "Three adapters from the first training round, loaded from the Hub; what happens to one test row.",
      "what": "Cell 0 says: this notebook does no training. It loads one LoRA adapter per family (first training round, recipe of <code>train.ipynb</code>: r 32 on the decoder, 5 epochs, all 900 clips, seed 0) from Hub folder <code>first-three-models</code>, attaches each to its public base model, and writes <code>submission.csv</code>. Then the five steps for one test row: repair damaged words, build candidates, score them with teacher forcing, decide, and use the filler panel for empty rows.",
      "why": "The evaluators run only this notebook, top to bottom, loading the model from the Hub; no training is allowed during evaluation (course grading document, conditions 1–4).",
      "from": "Course hand-in rules (course grading document); author notes.",
      "gone": "The examiner would have no map of the notebook.",
      "warn": "Kaggle text vs truth: cell 0 says 'about 25 minutes', the run printed 30.2 min. The 0.174 in cells 0 and 28 is the <b>six-model</b> five-fold figure; these three models give <b>0.179</b>. '0.174 vs 0.181' in cell 28 is own spelling vs common spelling, six models.",
      "say": "This notebook trains nothing. It loads my three adapters from Hugging Face, scores the candidate texts of every test row, applies the validated decision rule and writes submission.csv.",
      "ask": [
       [
        "Which number is your validation score for this notebook?",
        "0.179 per-clip WER over five folds, for these three models. 0.174 is the six-model set."
       ]
      ]
     },
     {
      "id": "i-c2",
      "t": "1 · Cell 2 · Setup",
      "k": "stage",
      "loc": "Inference · Cell 2 (= Training · Cell 2)",
      "sum": "Same setup as training: install peft if missing, uninstall torchao, print versions and GPU.",
      "what": "Identical code to training cell 2 (see that node). Printed in the final run: python 3.13.16 | torch 2.11.0+cu130 | transformers 5.20.2 | peft 0.21.2; GPUs visible: 2 | using Tesla T4.",
      "code": "need = [p for p in (\"peft\",) if not have(p)]\nif need:\n    subprocess.run([sys.executable, \"-m\", \"pip\", \"install\", \"-q\"] + need)\n# the image ships an old torchao that makes PEFT raise when it builds LoRA layers; it is not needed here\nsubprocess.run([sys.executable, \"-m\", \"pip\", \"uninstall\", \"-y\", \"-q\", \"torchao\"])",
      "why": "peft is needed to attach a LoRA adapter to a base model (PeftModel in cell 26). Evaluation condition 9: all dependencies must be installed in the notebook.",
      "from": "Library behaviour; course grading document condition 9.",
      "gone": "Cell 26 could not import PeftModel; the torchao problem would break adapter loading.",
      "change": "Same as training cell 2 (see '1 · Cell 2 · Setup and versions'). In inference: without the peft install, cell 26 fails on an image that lacks peft; keeping the old torchao can make PEFT raise when it builds the LoRA layers (the reason for the uninstall); skipping the version print changes no prediction but loses the record of the environment.",
      "alt": "Pin exact versions (for example <code>peft==0.21.2</code>), as the course's week-6 notebook pins its packages: more reproducible, but the install fails if Kaggle's Python no longer has that build.",
      "num": "Log: run log.",
      "warn": "'GPUs visible: 2' but only cuda:0 is used (DEV in cell 11).",
      "say": "Same setup as training: peft for the adapters, torchao removed, versions printed.",
      "ask": [
       [
        "Would this run on a fresh Kaggle session?",
        "Yes. It installs what is missing, finds the data by glob and downloads from a public repo; the evaluator-style rerun with no secret gave a byte-identical submission.csv."
       ]
      ]
     },
     {
      "id": "i-c5",
      "t": "2 · Cell 5 · Repo, folder, seeds",
      "k": "stage",
      "loc": "Inference · Cell 5",
      "sum": "HUB_REPO and HUB_FOLDER = first-three-models; seeds fixed only for tidiness.",
      "what": "Names the Hub repository and the folder that holds the three adapters, and seeds Python, NumPy and torch. Markdown cell 6: nothing below draws random numbers.",
      "code": "HUB_REPO = \"your-username/dlp-nppe2-disfluency-restoration\"\nHUB_FOLDER = \"first-three-models\"\nimport random, numpy as np\nrandom.seed(0); np.random.seed(0); torch.manual_seed(0)",
      "why": "Inference is deterministic: no sampling, no dropout (eval mode), only fixed scores, so a rerun gives the same file.",
      "from": "My own configuration.",
      "gone": "Seeds: nothing changes. HUB names: cell 23 cannot download the adapters.",
      "change": "Another <code>HUB_FOLDER</code> loads another model set (the six merged models sit at the top level and need different loading code); a wrong <code>HUB_REPO</code> stops cell 23. Other seeds change nothing: scoring is deterministic (eval mode, no sampling).",
      "alt": "Pin the Hub revision (<code>snapshot_download(..., revision=&lt;commit&gt;)</code>) so a later push cannot change the run; not done.",
      "say": "The repo and the adapter folder are named here. Seeds are fixed only for tidiness; nothing below is random.",
      "ask": [
       [
        "Why are your results reproducible?",
        "Scoring is deterministic: models in eval mode, no sampling. The weights are fixed on the Hub. A rerun gave a byte-identical submission.csv."
       ]
      ],
      "c": [
       {
        "id": "i-c5-folder",
        "t": "HUB_FOLDER = first-three-models",
        "k": "config",
        "loc": "Inference · Cell 5",
        "sum": "The sub-folder with the three seed-0 adapters of the first run, not the six merged models.",
        "what": "The repo holds two sets: six merged models at the top level (the training notebook's run) and the folder <code>first-three-models/</code> with three unmerged adapters plus <code>members.json</code>.",
        "code": "HUB_FOLDER = \"first-three-models\"",
        "why": "This set scored better on both boards (own spelling: 0.145 vs 0.167 public, 0.181 vs 0.209 private), although five-fold validation had the six slightly ahead (0.174 vs 0.179).",
        "gone": "Without the folder filter the notebook would need the 14 GB of merged models and different loading code.",
        "change": "Pointing at the six merged models reproduces the other final J2 (private 0.23442).",
        "alt": "Pin a Hub revision (a commit id) so the folder cannot change after the deadline; not done."
       }
      ]
     },
     {
      "id": "i-c8",
      "t": "3 · Cell 8 · Shared helpers",
      "k": "stage",
      "loc": "Inference · Cell 8 (= Training · Cell 5, identical)",
      "sum": "The same 338-line text-tools cell as training: rule, WER, repair, known rows, decision rules.",
      "what": "Word-for-word the training notebook's cell 5 (checked: identical source). See the training node '3 · Cell 5 · Shared text helpers' for every function. Markdown cell 7 lists the important ones.",
      "code": "def host_clean(text, item):\n    \"\"\"The cleaning rule found in the data: delete every occurrence of ONE listed item as a plain substring.\"\"\"\n    return norm(text.replace(item, \"\"))",
      "why": "The decision rule validated in training must be exactly the rule that writes the submission.",
      "from": "Training notebook cell 5.",
      "gone": "Nothing below can run.",
      "change": "Same as training cell 5 (see '3 · Cell 5 · Shared text helpers'). In inference, a changed default (for example <code>short_words</code> or <code>tau_long</code>) changes every row with text, and it would no longer be the rule that validation measured (fold-0 ablation in training cell 23).",
      "alt": "Put the helpers in one .py file (a Kaggle utility script) imported by both notebooks, so they cannot drift apart; the cell is pasted instead so each notebook runs on its own.",
      "say": "Cell 8 is the same helper cell as in training, so text is treated identically in both notebooks.",
      "ask": [
       [
        "Which helpers matter most here?",
        "host_clean (the rule), TextRestorer (word repair), known_originals (rows fixed by the rule), and the decision rules ensemble_decide and panel_pick."
       ]
      ]
     },
     {
      "id": "i-c11",
      "t": "4 · Cell 11 · The scorer",
      "k": "stage",
      "loc": "Inference · Cell 11 (= Training · Cell 18, identical)",
      "sum": "The same Scorer class: encoder cache, teacher-forced scores, probe, panel. greedy is not called here.",
      "what": "Identical to training cell 18 (checked). See the training node '8 · Cell 18 · The scorer' and its children. Markdown cell 12: a score here means the same thing as in validation.",
      "code": "    @torch.no_grad()\n    def score_texts(self, enc_one, texts, bs=64, token_budget=4000):\n        \"\"\"log P(text | audio) for many candidate texts of one clip (teacher forcing).\"\"\"",
      "why": "Same scoring code as validation, so the validated thresholds (short rows ≤ 8 words, gain > 0) mean the same thing.",
      "from": "Training notebook cell 18.",
      "gone": "No scores.",
      "change": "Same as training cell 18 (see '8 · Cell 18 · The scorer (212 lines)'). In inference: a smaller <code>token_budget</code> only slows it; a larger one risks out-of-memory on the longest test row (an earlier large-v3-turbo run failed on the 110-word test row, author run notes); <code>top_gaps</code> / <code>min_first</code> change which candidates exist (more gaps: more time and more chances for a wrong pick; not tested).",
      "alt": "Score the candidates of several rows in one batch (faster, same scores), or sort candidates by length to cut padding. Not needed: scoring took 11.2 / 6.2 / 11.5 min.",
      "warn": "<code>greedy</code> is defined (shared class) but never called in this notebook.",
      "say": "The scorer is the same class as in training: the encoder runs once per clip, and the decoder scores each candidate.",
      "ask": [
       [
        "Is greedy used here?",
        "No. It is part of the shared class; training uses it only to show that free transcription is worse."
       ]
      ]
     },
     {
      "id": "i-c14",
      "t": "5 · Cell 14 · Data",
      "k": "stage",
      "loc": "Inference · Cell 14 (= Training · Cell 7)",
      "sum": "Finds the data by glob; 900 train, 100 test, 29 items, 1,000 audio files.",
      "what": "Same code as training cell 7. test.csv has id + the clean transcript; train.csv has id + the verbatim transcript, used here only for text resources and known rows.",
      "code": "hits = sorted(os.path.dirname(p) for p in glob.glob(\"/kaggle/input/**/train.csv\", recursive=True))\nDATA_DIR = [h for h in hits if os.path.exists(os.path.join(h, \"unique_disfluencies.csv\"))][0]",
      "why": "No hard-coded path (evaluation condition 3: no dependence on local files).",
      "from": "Competition data; author run notes 'Data'.",
      "gone": "Nothing to predict.",
      "change": "Same as training cell 7 (see '4 · Cell 7 · Data loading'). In inference, a hard-coded path would break if the competition data were mounted under another folder (this run found it under /kaggle/input/competitions/disfluency-restoration). train.csv is still read: the text resources and known rows need it.",
      "alt": "An explicit DATA_DIR constant: simpler, but it breaks if the mount point moves.",
      "num": "Printed: train rows 900 | test rows 100 | listed items 29 | audio files 1000.",
      "say": "The data is found by a glob: 900 training rows, 100 test rows, 29 fillers, 1,000 audio files.",
      "ask": [
       [
        "Do you use training audio at inference?",
        "No. Only the training transcripts, for the word repair, the filler panel, the prior and the known rows. Only the 100 test clips are encoded."
       ]
      ]
     },
     {
      "id": "i-c17",
      "t": "6 · Cell 17 · Text-only resources",
      "k": "stage",
      "loc": "Inference · Cell 17",
      "sum": "Word repair from all 900 transcripts, the filler panel (184 texts), the prior; counts empty/damaged rows.",
      "what": "Builds three audio-free resources from the training transcripts: <code>TextRestorer</code>, <code>PANEL</code> (filler-only texts) and <code>prior</code> (how often each filler-only transcript occurs).",
      "code": "train_refs = [r[\"ref\"] for r in train_rows]\nrestorer = TextRestorer(train_refs, ITEMS)\nPANEL = panel_texts(train_refs, ITEMS)\nprior = Counter()\nfor t in train_refs:\n    toks = [strip_punct(x) for x in t.split()]\n    if toks and is_item_run(toks, ITEMS):\n        prior[\" \".join(toks)] += 1\nprint(\"filler-only transcripts in the panel:\", len(PANEL), \"| most common filler:\", restorer.empty_guess)\nprint(\"test rows: %d | empty clean text: %d | damaged words: %d\" % (\n    len(test_rows), sum(1 for r in test_rows if not r[\"clean\"]), sum(1 for r in test_rows if r[\"clean\"] and broken_tokens(r[\"clean\"]))))",
      "why": "At inference all 900 transcripts may be used (in validation only the training folds were).",
      "from": "Training cell 5 helpers; competition training transcripts only.",
      "gone": "No word repair, no panel, no prior: damaged and empty rows would be copied (1.0 per empty row).",
      "change": "Building the resources from training folds only (as in validation) would give a smaller word dictionary and a weaker prior; not tested on test. Using all 900 is the same choice as training the final models on all 900. The prior weight (1.0) and the add-0.5 smoothing change which filler-only text empty rows get; not tuned.",
      "alt": "An outside Hindi word list for the repair: not allowed (competition rule 3, no external data). Adding the words of the test clean texts to the dictionary: they hold no labels, but it was not done and not tested.",
      "num": "Printed: panel 184 texts | most common filler हम्म | 100 test rows, 10 empty, 7 with damaged words.",
      "say": "From training transcripts only: the word repair, 184 filler-only texts for empty rows, and how common each one is. The test file has 10 empty rows and 7 damaged ones.",
      "ask": [
       [
        "Is it fair to build these from training transcripts?",
        "Yes: it is competition training data, no test labels. The same resources were built from training folds in validation."
       ]
      ],
      "c": [
       {
        "id": "i-c17-out",
        "t": "184 texts · 10 empty · 7 damaged",
        "k": "result",
        "loc": "Inference · Cell 17 output",
        "sum": "The panel has 184 texts; the commonest filler is हम्म; 10 empty and 7 damaged test rows.",
        "what": "Printed: 'filler-only transcripts in the panel: 184 | most common filler: हम्म' and 'test rows: 100 | empty clean text: 10 | damaged words: 7'.",
        "from": "Inference log.",
        "say": "Ten test rows are empty and seven have broken words; those are the rows the text tools handle."
       }
      ]
     },
     {
      "id": "i-c20",
      "t": "7 · Cell 20 · Rows known from the rule",
      "k": "stage",
      "loc": "Inference · Cell 20",
      "sum": "known_originals on the test file: 10 rows (8 training twins, 2 test pairs), each verified by an assert.",
      "what": "Finds the test rows whose original follows from the cleaning rule alone and asserts, for every one, that deleting some listed item gives back its clean text. They are still scored by the models (a small labelled check), then replaced in cell 29.",
      "code": "KNOWN = known_originals(test_rows, train_refs, ITEMS)\nclean_of = {r[\"id\"]: r[\"clean\"] for r in test_rows}\nfor i, (t, how_known) in KNOWN.items():\n    assert any(d in t and host_clean(t, d) == clean_of[i] for d in ITEMS), \"a known row must reduce to its clean text\"\nprint(\"test rows whose original follows from the rule:\", len(KNOWN), \"|\", dict(Counter(h.split(\",\")[0] for _, h in KNOWN.values())))",
      "why": "When the rule pins the original down, no model guess is needed, and it is a free check of the models.",
      "from": "Data observation (repeated utterances); training cell 5 <code>known_originals</code>.",
      "gone": "The 6 rows where the models were not exact would keep their errors.",
      "change": "Without the replacement, 6 of the 10 rows keep the models' answers (the models were exact on 4). Without the assert, a wrong 'known' row could slip in unnoticed. A lower KNOWN_MIN_WORDS would find more rows but could match short replies from different clips (not tested).",
      "alt": "Match repeated clips by audio hash (author run notes 9 test clips have byte-identical audio in train), or trust the models on every row.",
      "num": "Printed: 10 rows | {'same utterance in the training file': 8, 'same utterance twice in this file': 2}.",
      "say": "Ten test rows can be answered by the rule alone: eight match a training transcript, two are the same sentence twice in the test file. An assert checks every one.",
      "ask": [
       [
        "Isn't using training transcripts to fill test rows a leak?",
        "It uses only competition data and the cleaning rule, no test labels. Every row is verified by the assert. It touches 10 rows, and the models were already exact on 4 of them."
       ]
      ],
      "c": [
       {
        "id": "i-c20-assert",
        "t": "assert: known row → clean text",
        "k": "check",
        "loc": "Inference · Cell 20",
        "sum": "Every known original must turn back into its clean text by deleting one listed item.",
        "what": "If any known original fails the rule, the notebook stops with 'a known row must reduce to its clean text'.",
        "code": "    assert any(d in t and host_clean(t, d) == clean_of[i] for d in ITEMS), \"a known row must reduce to its clean text\"",
        "why": "A wrong 'known' row would replace a possibly correct model answer; the assert makes that impossible.",
        "gone": "A row 'known' by mistake would silently overwrite the models' answer.",
        "change": "Turning the assert into a skip (drop that row from KNOWN) would keep the run going with the model's answer. Nothing changes here: all 10 rows passed.",
        "alt": "Compare each known row with the models' choice as a sanity check (they agreed exactly on 4 of 10).",
        "say": "The assert re-applies the rule to each known original; it must give back the clean text exactly."
       }
      ]
     },
     {
      "id": "i-c23",
      "t": "8 · Cell 23 · Adapters from the Hub",
      "k": "stage",
      "loc": "Inference · Cell 23",
      "sum": "snapshot_download of first-three-models/ only; members.json names each adapter's base and processor.",
      "what": "Reads <code>HF_TOKEN</code> from Kaggle secrets if attached (otherwise None), downloads only the adapter folder from the Hub repo, reads <code>members.json</code> and prints each adapter's base model and size.",
      "code": "from huggingface_hub import snapshot_download\ntoken = None\ntry:\n    from kaggle_secrets import UserSecretsClient\n    token = UserSecretsClient().get_secret(\"HF_TOKEN\")     # only needed while the repository is private\nexcept Exception:\n    pass\nMODEL_DIR = os.path.join(snapshot_download(HUB_REPO, token=token, allow_patterns=[HUB_FOLDER + \"/*\"]), HUB_FOLDER)\nMEMBER_INFO = json.load(open(os.path.join(MODEL_DIR, \"members.json\")))[\"members\"]\nMEMBERS = [m[\"name\"] for m in MEMBER_INFO]\nprint(\"adapters loaded from the Hugging Face Hub: %s, folder %s\" % (HUB_REPO, HUB_FOLDER))\nfor m in MEMBER_INFO:\n    print(\"   %-24s base model %-34s adapter %.0f MB\" % (m[\"name\"], m[\"base\"], os.path.getsize(os.path.join(MODEL_DIR, m[\"name\"], \"adapter_model.safetensors\")) / 2 ** 20))",
      "why": "Evaluation condition 2: the model must be loaded from the submitted Hugging Face repository.",
      "from": "Course hand-in (course grading document); <code>huggingface_hub.snapshot_download</code> (library).",
      "gone": "No adapters; nothing to score with.",
      "change": "Without <code>allow_patterns</code> it would download the whole repo, including about 14 GB of merged models it does not use.",
      "alt": "<code>PeftModel.from_pretrained(base, \"repo\", subfolder=...)</code> directly from the Hub; one snapshot makes members.json available first.",
      "num": "Printed: whisper-large-v3 (openai/whisper-large-v3) 130 MB; whisper-hindi-medium (vasista22/whisper-hindi-medium) 78 MB; whisper-hindi-large-v2 (vasista22/whisper-hindi-large-v2) 130 MB.",
      "say": "I download only the adapter folder from my Hugging Face repo. members.json tells which public base model each adapter belongs to.",
      "ask": [
       [
        "The rule says load the model from your repo, but you load base weights from OpenAI and vasista22?",
        "An adapter cannot run without its base. Everything I trained is in my repo, and members.json names each unchanged public base model."
       ]
      ],
      "c": [
       {
        "id": "i-c23-snap",
        "t": "allow_patterns = first-three-models/*",
        "k": "config",
        "loc": "Inference · Cell 23",
        "sum": "Download only the adapter folder (338 MB in all), not the six merged models.",
        "what": "<code>snapshot_download</code> fetches matching files into the local Hub cache and returns the snapshot path; the folder name is appended to get <code>MODEL_DIR</code>.",
        "code": "MODEL_DIR = os.path.join(snapshot_download(HUB_REPO, token=token, allow_patterns=[HUB_FOLDER + \"/*\"]), HUB_FOLDER)",
        "why": "Saves time and disk; the adapters are all this notebook needs.",
        "gone": "The whole 15 GB repo would be downloaded.",
        "change": "Another folder name loads another model set (the top-level merged models need different loading code).",
        "alt": "<code>hf_hub_download</code> per file, or <code>PeftModel.from_pretrained</code> with the repo id and a <code>subfolder</code> straight from the Hub."
       },
       {
        "id": "i-c23-token",
        "t": "HF_TOKEN only if attached",
        "k": "check",
        "loc": "Inference · Cell 23",
        "sum": "Token from Kaggle secrets if present, else None: the public repo downloads without it.",
        "what": "The <code>try/except</code> keeps the notebook running when no secret is attached, which is how the evaluators run it.",
        "code": "    token = UserSecretsClient().get_secret(\"HF_TOKEN\")     # only needed while the repository is private\nexcept Exception:\n    pass",
        "why": "The repo is public, so the notebook must work with no secret; the token is never printed.",
        "gone": "Without try/except the notebook would stop when no secret is attached, which is how evaluators run it.",
        "change": "Requiring a token would break the evaluator run. Passing <code>token=None</code> works for a public repo: the public rerun did exactly that (31.3 min, byte-identical file).",
        "alt": "Read the token from an environment variable, or delete the token code now that the repo is public.",
        "warn": "Cell 22's text says the cell uses the token 'while the repository is private'. The run log shows the Hub warning 'You are sending unauthenticated requests'; author notes reads this as: no token was used. But that warning is printed when cell 26 downloads the base models, which are never given the token, so on its own it does not prove cell 23 ran without one. The firm evidence is the evaluator-style rerun with no secret (<code>disfluency-restoration-three-models-public-rerun</code>, 31.3 min), which gave a byte-identical file (author run notes).",
        "say": "It works with no secret. An evaluator-style rerun without any token gave a byte-identical submission."
       },
       {
        "id": "i-c23-members",
        "t": "members.json: name, base, processor",
        "k": "data",
        "loc": "Inference · Cell 23",
        "sum": "One dict per adapter with its base checkpoint and processor; adapters 130 / 78 / 130 MB.",
        "what": "The file in <code>first-three-models/</code> lists whisper-large-v3 (openai/whisper-large-v3), whisper-hindi-medium (vasista22/whisper-hindi-medium, processor openai/whisper-medium) and whisper-hindi-large-v2 (vasista22/whisper-hindi-large-v2, processor openai/whisper-large-v2), plus a recipe line 'LoRA r=32 on the decoder, 5 epochs, lr 3e-4, all 900 training clips, seed 0'.",
        "why": "The notebook loads whatever members.json lists, so the model set is data, not code.",
        "from": "Written by the upload notebook <code>disfluency-restoration-upload-first-three</code> (local copy run log).",
        "num": "Sizes check out: 34,078,720 LoRA weights × 4 bytes (fp32) = 130 MiB; 20,447,232 × 4 = 78 MiB.",
        "warn": "Its format (list of dicts) differs from the members.json the training notebook writes (list of names + config); it was written by the upload notebook, not by nppe2-train-six-r1."
       }
      ]
     },
     {
      "id": "i-c26",
      "t": "9 · Cell 26 · Score with PeftModel",
      "k": "stage",
      "loc": "Inference · Cell 26 (+ markdown cells 25, 27)",
      "sum": "Per model: fp16 base + adapter (unmerged, fp32 LoRA), cache 100 clips, probe every row, panel empty rows.",
      "what": "For each member in turn: load the processor and the public base in fp16, attach the adapter with <code>PeftModel.from_pretrained</code>, cast the LoRA weights to fp32, move to the GPU in eval mode, cache the encoder for the 100 test clips, <code>probe</code> every test row, score the panel for the 10 empty rows, print counts, then delete the model and free the GPU.",
      "code": "from peft import PeftModel\n\ntest_ids = [r[\"id\"] for r in test_rows]\nRECS, PANELS = {}, {}\nfor m in MEMBER_INFO:\n    name, t0 = m[\"name\"], time.time()\n    proc = WhisperProcessor.from_pretrained(m[\"processor\"])\n    try:\n        model = WhisperForConditionalGeneration.from_pretrained(m[\"base\"], torch_dtype=torch.float16, attn_implementation=\"sdpa\")\n    except Exception:\n        model = WhisperForConditionalGeneration.from_pretrained(m[\"base\"], torch_dtype=torch.float16)\n    model = PeftModel.from_pretrained(model, os.path.join(MODEL_DIR, name))\n    for n_, p in model.named_parameters():\n        if \"lora_\" in n_:\n            p.data = p.data.float()            # adapters in full precision, base weights in half precision, as in training\n    model.to(DEV).eval()\n    sc = Scorer(model, proc)\n    sc.cache_encoder(test_ids, AUDIO_PATH, log_every=10 ** 9)\n    RECS[name] = {r[\"id\"]: sc.probe(r[\"id\"], r[\"clean\"], restorer, ITEMS) for r in test_rows}\n    PANELS[name] = {r[\"id\"]: sc.panel(r[\"id\"], PANEL) for r in test_rows if not r[\"clean\"]}\n    n_c = sum(len(q.get(\"cand\", [])) + len(q.get(\"cand2\", [])) for q in RECS[name].values())\n    print(\"%s | candidates scored %d | failed rows %d | %.1f min\" % (\n        name, n_c, sum(1 for q in RECS[name].values() if q.get(\"failed\")), (time.time() - t0) / 60))\n    del sc, model\n    free_gpu()",
      "why": "The same numerical set-up as training (fp16 base, fp32 adapter), so scores mean what they meant in validation. One model at a time fits in the T4's 15 GB.",
      "from": "Course: PEFT adapters (contpretrain and task-specific-finetuning-lora notebooks); <code>PeftModel.from_pretrained</code> (PEFT library).",
      "gone": "No scores; every row would fall back to the text-only repair (private 0.26402 for that file).",
      "change": "Merging each adapter first (as the six-model set did) gives the same maths; the check in training moved a sentence score by at most 0.034.",
      "alt": "Loading the six merged models (J2): private 0.23442.",
      "num": "Printed: whisper-large-v3 8,642 candidates, 0 failed, 11.2 min; whisper-hindi-medium 8,027, 0, 6.2 min; whisper-hindi-large-v2 8,239, 0, 11.5 min.",
      "warn": "Markdown cell 27 says 'about 8 minutes per large model, 4 for medium'; the printed times are 11.2 / 6.2 / 11.5 min (total run 30.2 min). The text was written before the final run.",
      "say": "For each model I load the public base in half precision and attach my adapter without merging. Then I cache the encoder for the 100 test clips, score every row's candidates, score the panel for empty rows, and free the GPU for the next model.",
      "ask": [
       [
        "Why upcast the LoRA weights to fp32 at inference?",
        "To match training exactly: the adapters were trained in fp32 on an fp16 base, so a score here means the same as in validation."
       ],
       [
        "Why torch.no_grad() and eval()?",
        "No gradients are needed for scoring (less memory, faster), and eval() turns off dropout, so the scores are deterministic."
       ]
      ],
      "c": [
       {
        "id": "i-c26-peft",
        "t": "fp16 base + attached adapter",
        "k": "step",
        "loc": "Inference · Cell 26",
        "sum": "Each targeted layer computes W·x + (α/r)·B·A·x; the adapter loads frozen, in inference mode.",
        "what": "<code>PeftModel.from_pretrained</code> reads <code>adapter_config.json</code> (r 32, α 64, target regex) and <code>adapter_model.safetensors</code> and wraps the matching decoder layers. Nothing is merged.",
        "code": "    model = PeftModel.from_pretrained(model, os.path.join(MODEL_DIR, name))",
        "why": "An adapter (130 MB) is far smaller than a merged model (2.9 GB), and the base stays untouched.",
        "gone": "The base model alone would score like zero-shot Whisper, which barely writes fillers.",
        "change": "Merging the adapter at load time (<code>merge_and_unload()</code>) gives the same scores up to fp16 rounding, and slightly faster scoring.",
        "alt": "Load the six merged models instead (the J2 notebook): private 0.23442.",
        "say": "The adapter is attached to the public base model, not merged, so each layer adds its small update."
       },
       {
        "id": "i-c26-fp32",
        "t": "LoRA weights to fp32",
        "k": "step",
        "loc": "Inference · Cell 26",
        "sum": "Every parameter whose name contains lora_ is cast to fp32, as in training.",
        "what": "The base stays fp16; the adapter matrices A and B become fp32.",
        "code": "    for n_, p in model.named_parameters():\n        if \"lora_\" in n_:\n            p.data = p.data.float()            # adapters in full precision, base weights in half precision, as in training",
        "why": "Identical precision to validation, so the validated thresholds still apply.",
        "gone": "Slightly different scores from rounding (not measured); the thresholds were set on fp32 adapters.",
        "change": "Leaving the adapters in fp16 would give slightly different scores (not measured); the thresholds were validated with fp32 adapters.",
        "alt": "Merge in fp32 and cast to fp16, as the training notebook does for the six models.",
        "say": "The adapter runs in full precision exactly as in training."
       },
       {
        "id": "i-c26-run",
        "t": "Cache · probe · panel · free",
        "k": "step",
        "loc": "Inference · Cell 26",
        "sum": "Encoder cache for 100 clips; probe all 100 rows; panel for the 10 empty rows; free the GPU.",
        "what": "<code>RECS[name]</code> holds each row's probe record, <code>PANELS[name]</code> the panel scores of the empty rows. <code>del</code> + <code>free_gpu()</code> release memory before the next model.",
        "code": "    sc.cache_encoder(test_ids, AUDIO_PATH, log_every=10 ** 9)\n    RECS[name] = {r[\"id\"]: sc.probe(r[\"id\"], r[\"clean\"], restorer, ITEMS) for r in test_rows}\n    PANELS[name] = {r[\"id\"]: sc.panel(r[\"id\"], PANEL) for r in test_rows if not r[\"clean\"]}",
        "why": "All decisions are made later from these stored scores, once all three models are done.",
        "gone": "No scores: every row would get the text-only answer (private 0.26402 for that file).",
        "change": "Scoring the panel for every row, not only empty ones, would cost time for nothing.",
        "alt": "Run the models in parallel on the two T4s (about half the 30 min; not done).",
        "num": "About 80 candidates per row per model; 0 failed rows.",
        "say": "Each model scores every row and the panel, then is removed so the next one fits."
       }
      ]
     },
     {
      "id": "i-c29",
      "t": "10 · Cell 29 · Decide, check, submit",
      "k": "stage",
      "loc": "Inference · Cell 29 (+ markdown cells 28, 30)",
      "sum": "Two answers (own vs common spelling), a label-free check picks one, asserts, submission.csv.",
      "what": "Markdown cell 28 explains the spelling problem: a lone filler's spelling is mostly the transcriber's habit. <code>decide_all(False)</code> gives the models' own spelling; <code>decide_all(True)</code> writes a lone filler as the commonest one (हम्म). Both files are written. A label-free check on the test predictions decides which becomes <code>submission.csv</code>. Then 8 example rows and the total time are printed.",
      "code": "COMMON = restorer.empty_guess                    # the commonest filler of filler-only training transcripts\nITEM_WORDS = {w for d in ITEMS for w in d.split()}\n...\nown, how = decide_all(False)                     # the models' own choice of filler\nprint(how)\nalt, how_alt = decide_all(True)                  # a lone filler written as the commonest filler\nwrite(\"submission_models_spelling.csv\", own)\nwrite(\"submission_common_spelling.csv\", alt)\n...\nSPELL_COMMON = tail < 0.05\n...\npred = alt if SPELL_COMMON else own\nprint(\"rows changed relative to the clean text:\", sum(pred[r[\"id\"]] != r[\"clean\"] for r in test_rows), \"of\", len(test_rows))\nwrite(\"submission.csv\", pred)",
      "why": "Every row must get an answer from the validated rule; the files must be exactly in the required format (evaluation conditions 6–7).",
      "from": "My own decision code; rule validated in the training notebook (cells 23, 25) and the five-fold runs.",
      "gone": "No submission.",
      "change": "Writing <code>own</code> as submission.csv (what cross-validation preferred) would have scored private 0.18134 (rank 15) instead of 0.20634.",
      "alt": "Submitting the models' own spelling; the six models.",
      "num": "Printed: {'scored, models added': 90, 'empty row: filler panel': 10, 'known rows the models had exactly right': 4, 'known rows replaced by the known original': 6}; the two answers differ in 8 rows; check 15 of 80 (18.8%) vs 52 of 808 (6.4%, bound 7.9%), chance 0.0013 → True; 73 of 100 rows changed; total 30.2 min.",
      "warn": "Markdown cell 28: '0.174 against 0.181' are six-model five-fold figures; '52 of 808 in the five-fold runs of train.ipynb, section 4' is not printed by the Kaggle training notebook; it comes from the five-fold runs of the six-model recipe (author run notes, 29 Nov 15:10).",
      "say": "Rows with text are decided by adding the three models' gains; empty rows by the panel; known rows take the known original. I write two files, and a label-free check picks which one is submission.csv. That pick was my one mistake: it cost 0.025 on private.",
      "ask": [
       [
        "How do you know the file is right?",
        "write() asserts 100 unique ids in test order, no empty prediction and tidy spaces, and reads the file back. An evaluator-style rerun gave a byte-identical file."
       ],
       [
        "Which file was best on private?",
        "submission_models_spelling.csv, written by this same notebook: 0.18134, rank 15. The chosen submission.csv scored 0.20634."
       ]
      ],
      "c": [
       {
        "id": "i-dec",
        "t": "decide_all(spell_common)",
        "k": "func",
        "loc": "Inference · Cell 29 · decide_all()",
        "sum": "Empty rows → panel; rows with text → ensemble_decide; known rows → known original.",
        "what": "Loops over the test rows and returns predictions plus a Counter of how each row was decided.",
        "code": "def decide_all(spell_common):\n    pred, how = {}, Counter()\n    for r in test_rows:\n        i, clean = r[\"id\"], r[\"clean\"]\n        if not clean:\n            scs = [PANELS[n][i] for n in MEMBERS if i in PANELS[n]]\n            pred[i] = panel_pick(scs, PANEL, prior, ITEMS) if scs else restorer.empty_guess\n...\n        qs = [RECS[n][i] for n in MEMBERS if not RECS[n][i].get(\"failed\") and RECS[n][i].get(\"cand\")]\n...\n        if not qs:\n            pred[i] = restorer.restore_info(clean)[0]\n            how[\"text-only repair (no scores)\"] += 1\n        elif len(qs) == 1:\n            pred[i] = probe_decide(qs[0])\n            how[\"scored, one model\"] += 1\n        else:\n            pred[i] = ensemble_decide(qs)\n            how[\"scored, models added\"] += 1",
        "why": "One function with a switch makes the two answers differ only by the spelling rule.",
        "from": "My own code using the training cell-5 decision rules.",
        "gone": "No predictions.",
        "change": "<code>spell_common=False</code> gives the models' own spelling everywhere: private 0.18134 instead of 0.20634. One model (probe_decide) instead of three: 0.1132 to 0.1225 against 0.0977 on fold 0 (training cell 23). Without the known-row replacement, 6 rows keep the models' answers.",
        "alt": "A vote: each model picks its best candidate and the majority wins (not tested; summing gains also uses how sure each model is). Weighting models by their held-out score (not tested). Six models instead of three: five-fold 0.174 against 0.179, private 0.23442 with both spelling rules.",
        "say": "decide_all answers every row: the panel for empty rows, the summed model gains for rows with text, and the known original where the rule gives it.",
        "c": [
         {
          "id": "i-d-empty",
          "t": "Empty rows: panel_pick",
          "k": "step",
          "loc": "Inference · Cell 29 · decide_all()",
          "sum": "Mean panel score of the models + log prior; with spell_common, keep the count but write हम्म.",
          "what": "10 empty test rows. With <code>spell_common=True</code> the chosen text's number of words is kept and every word becomes <code>COMMON</code> (हम्म).",
          "code": "            pred[i] = panel_pick(scs, PANEL, prior, ITEMS) if scs else restorer.empty_guess\n            if spell_common:\n                pred[i] = \" \".join([COMMON] * len(pred[i].split()))",
          "why": "The models hear how many hums there are far better than how the transcriber spelt them.",
          "gone": "Empty rows would get the fixed guess हम्म (fold 0: 0.792 against 0.762 with the panel).",
          "change": "With spell_common False the panel's own spelling is kept. On private, changing the empty-row answers made no difference (E, F1, F3, F5 all 0.18134).",
          "alt": "Take the number of hums from IndicConformer: tried on the public board (I1, 0.13414 against H2's 0.12461), worse, dropped (author run notes).",
          "num": "README: changing the answers for empty rows changed nothing on private (files E, F1, F3, F5 all 0.18134)."
         },
         {
          "id": "i-d-text",
          "t": "Rows with text: models added",
          "k": "step",
          "loc": "Inference · Cell 29 · decide_all()",
          "sum": "Records that did not fail and have candidates; ensemble_decide over them (90 rows).",
          "what": "With 2 or 3 usable records, <code>ensemble_decide</code>; with 1, <code>probe_decide</code>; with none, the text-only repair.",
          "code": "        else:\n            pred[i] = ensemble_decide(qs)\n            how[\"scored, models added\"] += 1",
          "why": "The validated rule: short rows always insert the best summed candidate; long rows only if the summed gain is positive.",
          "gone": "Rows with text would get only the text-only repair (that file: private 0.26402, against 0.18305 with the models summed).",
          "change": "One model (probe_decide) instead of the sum: 0.1132 to 0.1225 against 0.0977 on fold 0 (training cell 23).",
          "alt": "A majority vote across models, or weighted sums: not tested.",
          "num": "All 90 rows with text were decided by the three models added."
         },
         {
          "id": "i-d-spell",
          "t": "spell_common: short rows get हम्म",
          "k": "step",
          "loc": "Inference · Cell 29 · decide_all()",
          "sum": "Rows of 1–2 clean words with no filler word of their own: only हम्म candidates, no extra copies.",
          "what": "The models still choose the place; the item is forced to the commonest filler when such a candidate exists.",
          "code": "        if (spell_common and qs and len(clean.split()) <= 2 and COMMON not in clean\n                and not any(strip_punct(w) in ITEM_WORDS for w in clean.split())):\n            qs = [dict(q, cand=[c for c in q[\"cand\"] if c[0] == COMMON] or q[\"cand\"], cand2=[]) for q in qs]",
          "why": "The idea came from public-leaderboard submissions: the test clips seemed to spell lone fillers as हम्म more often than training clips.",
          "gone": "Without it (spell_common False): private 0.18134 instead of 0.20634.",
          "change": "Applying it to rows of up to 4 words: not tested.",
          "alt": "Leave the spelling to the models, the validated choice.",
          "warn": "This short-row rule cost 0.025 on private (0.18134 → 0.20634). Held-out validation had said it was slightly worse (0.1805 vs 0.1744, six models). Lesson: when cross-validation and the public board disagree, trust cross-validation.",
          "say": "With the common spelling, a short reply gets हम्म at the place the models chose."
         },
         {
          "id": "i-d-known",
          "t": "Known rows: check, then replace",
          "k": "step",
          "loc": "Inference · Cell 29 · decide_all()",
          "sum": "First count how many known rows the models had exactly right (4), then replace all 10 (6 changed).",
          "what": "The known originals act as a small labelled check before they overwrite the model answers.",
          "code": "    if KNOWN:\n        w = [row_wer(t, pred[i]) for i, (t, _) in KNOWN.items()]\n        how[\"known rows the models had exactly right\"] = sum(x == 0 for x in w)\n        for i, (t, _) in KNOWN.items():\n            how[\"known rows replaced by the known original\"] += pred[i] != t\n            pred[i] = t",
          "why": "The rule's answer is certain; the models' is a guess.",
          "gone": "Six rows would keep the models' answers.",
          "change": "Counting before replacing gives the 4-of-10 check; replacing first would hide how good the models were.",
          "alt": "Use the known rows only as a check and keep the models' answers (worse by up to 6 rows).",
          "num": "Models exact on 4 of the 10 known rows; 6 replaced."
         }
        ]
       },
       {
        "id": "i-write",
        "t": "write(): four asserts + read-back",
        "k": "check",
        "loc": "Inference · Cell 29 · write()",
        "sum": "100 unique ids in test order, no empty prediction, tidy whitespace, file reads back identically.",
        "what": "Writes id, transcript with the csv module (UTF-8), then reads the file back and compares ids and non-empty transcripts.",
        "code": "def write(name, pred):\n    ids = [r[\"id\"] for r in test_rows]\n    assert len(pred) == len(ids) == len(set(ids)), \"row count or duplicate ids\"\n    assert all(isinstance(pred[i], str) and pred[i].strip() for i in ids), \"missing prediction\"\n    assert all(pred[i] == norm(pred[i]) for i in ids), \"untidy whitespace\"\n...\n    back = read_csv(path)\n    assert [r[\"id\"] for r in back] == ids and all(r[\"transcript\"] for r in back), \"file does not read back correctly\"",
        "why": "Evaluation conditions 6–7: predictions for all test samples, in the prescribed format. A silent format error would cost far more than any model choice.",
        "gone": "A broken file could be submitted without warning.",
        "change": "Without the read-back the file would still be written, but a quoting or encoding error would go unseen until Kaggle rejected it.",
        "alt": "pandas <code>to_csv(index=False)</code>; the csv module needs no pandas and keeps ids as strings.",
        "say": "Before saving, the notebook asserts 100 unique ids in test order, no empty answers and tidy spaces, and it reads the file back."
       },
       {
        "id": "i-added",
        "t": "added_words(base, text)",
        "k": "func",
        "loc": "Inference · Cell 29 · added_words()",
        "sum": "The words of the prediction that are not in the base text: what the models inserted.",
        "what": "A multiset difference: each base word can cancel one equal word of the prediction; the rest are the inserted words.",
        "code": "def added_words(base, text):\n    \"\"\"The words of `text` that are not words of `base` (what was inserted).\"\"\"\n    left, extra = Counter(base.split()), []\n    for w in text.split():\n        if left[w] > 0:\n            left[w] -= 1\n        else:\n            extra.append(w)\n    return extra",
        "why": "The label-free check counts rows where the models inserted exactly हम्म.",
        "from": "My own code.",
        "gone": "The check could not be computed.",
        "change": "A plain set difference would give the same result: a feasible item never occurs in the clean text, so every inserted word is new (from reading the code). Comparing with the raw clean text instead of the repaired base would count repaired words (है for ै) as insertions, and damaged rows would never count as 'हम्म only'.",
        "alt": "Read the inserted item straight from the winning candidate, or align the two texts with <code>edit_ops</code>; same count expected.",
        "say": "added_words tells me which words the models inserted into a row."
       },
       {
        "id": "i-check",
        "t": "Label-free check of filler style",
        "k": "decision",
        "loc": "Inference · Cell 29 · check",
        "sum": "Test rows where models insert only हम्म vs the held-out training rate; one-sided binomial test.",
        "what": "Among the 80 test rows with text that are not known and have scores, count rows whose inserted words are all हम्म. Compare with the reference rate 52 / 808 from held-out training rows: upper 95% bound p̂ + 1.645·√(p̂(1 − p̂)/808), then the binomial tail P(X ≥ count | n, bound). Below 0.05 → <code>SPELL_COMMON = True</code>.",
        "code": "REF_COMMON, REF_ROWS = 52, 808\n...\np_ref = REF_COMMON / REF_ROWS\np_hi = p_ref + 1.645 * math.sqrt(p_ref * (1 - p_ref) / REF_ROWS)\ntail = sum(math.comb(checked, j) * p_hi ** j * (1 - p_hi) ** (checked - j) for j in range(inserted_common, checked + 1))\nSPELL_COMMON = tail < 0.05",
        "why": "If this test set is written with हम्म more often than training, the common spelling should help. The check uses only test predictions and a training rate, no test labels.",
        "from": "One-sided binomial test with a normal-approximation bound (statistics; Beyond the course). Reference rate from the five-fold runs (author run notes).",
        "gone": "One fixed file would be submitted.",
        "change": "It fired (0.0013). With the six models the count was 13 of 80 (tail 0.0093); it would switch off at 10 or fewer (author run notes). A stricter cut, for example a tail below 0.001, would have switched it off here: submission.csv would then have been the models' own spelling, private 0.18134 instead of 0.20634. Using the point rate 6.4% instead of the 7.9% upper bound would make it fire more easily.",
        "alt": "No gate: always submit the validated own spelling (what cross-validation chose; private 0.18134). A two-sided test would also catch a test set that uses हम्म less often than training.",
        "warn": "The check is label-free, but the <i>idea</i> of the spelling rule came from public-board submissions, and it did not protect the private score: the chosen file lost 0.025.",
        "say": "The models put हम्म into 15 of 80 test rows, far above the 7.9% upper bound from training. The chance of that if the test set were written like train is 0.0013, so the check chose the common spelling.",
        "ask": [
         [
          "Is the check really label-free?",
          "Yes: only the models' test predictions and a rate measured on training folds. What was not label-free is the idea of the spelling rule, which came from the public board."
         ]
        ],
        "c": [
         {
          "id": "i-chk-num",
          "t": "15 of 80 vs bound 7.9%: p = 0.0013",
          "k": "metric",
          "loc": "Inference · Cell 29 · output",
          "sum": "p̂ = 52/808 = 6.4%; bound 6.4% + 1.645 × 0.86% = 7.9%; P(X ≥ 15 | 80, 0.079) = 0.0013.",
          "what": "Printed: 'rows with text checked: 80 | the models insert हम्म in 15 (18.8%) | held-out training rows: 52 of 808 (6.4%, upper bound 7.9%)', 'chance … 0.0013', 'lone fillers are written as the commonest filler: True'.",
          "why": "Using the upper bound, not p̂, makes the test conservative.",
          "from": "Inference log.",
          "change": "With the 7.9% bound the check fires from 11 rows of 80 (tail 0.048) and is off at 10 (0.096). With the point rate 6.4% it would fire from 10 rows (0.032). Computed here with the same formula.",
          "alt": "An exact binomial bound, or a Bayesian beta-binomial comparison (Beyond the course; not tested)."
         }
        ]
       },
       {
        "id": "i-pick",
        "t": "SPELL_COMMON → submission.csv",
        "k": "decision",
        "loc": "Inference · Cell 29 · final choice",
        "sum": "Check fired, so the common-spelling file became submission.csv: private 0.20634 (own: 0.18134).",
        "what": "<code>pred = alt if SPELL_COMMON else own</code>, then <code>write(\"submission.csv\", pred)</code>. The other two files stay in the output.",
        "code": "pred = alt if SPELL_COMMON else own",
        "why": "The rule was meant to adapt to the test set's transcriber habit without reading labels.",
        "from": "My own choice.",
        "gone": "submission.csv = own spelling: private 0.18134, rank 15.",
        "change": "Own spelling 0.18134 private / 0.14517 public; common spelling 0.20634 private / 0.11183 public.",
        "alt": "Trusting cross-validation (own spelling, 0.1744 vs 0.1805 held-out for six models).",
        "warn": "This is the one public-board-driven choice, and it cost 0.025 on private. Say it openly.",
        "say": "My one mistake: the spelling rule came from the public board. My validation said it was slightly worse, and on private it cost 0.025. The models' own spelling, written by this same notebook, would have scored 0.18134.",
        "ask": [
         [
          "You tuned on the public leaderboard?",
          "Yes, for the spelling rule. It came from public submissions, then I gated it with the label-free check. Validation said it was slightly worse; on private it cost 0.025. Lesson: trust cross-validation."
         ]
        ]
       },
       {
        "id": "i-c29-out",
        "t": "73 of 100 changed · 30.2 min",
        "k": "result",
        "loc": "Inference · Cell 29 output (+ markdown cell 30)",
        "sum": "Two answers differ in 8 rows; 73 of 100 rows differ from the clean text; total run time 30.2 min.",
        "what": "Examples printed: a filler put back inside a sentence (जैसे वो … → जैसे उम्म वो …), a short reply that gets its backchannel (क्या → हम्म क्या), and a damaged row rebuilt (करवा री ै → करवा रही है).",
        "from": "Inference log (run log); submission.csv byte-identical to the ZIP's.",
        "say": "Seventy-three of a hundred rows changed, and the whole notebook ran in about thirty minutes."
       }
      ]
     }
    ]
   },
   {
    "id": "results",
    "t": "Results and numbers",
    "k": "stage",
    "loc": "author run notes (1 Dec) · author notes",
    "sum": "Five-fold 0.179 (three models); public 0.11183; private 0.20634, rank 30 of 135.",
    "what": "The numbers to know, each with what it measures: validation (five-fold, all training clips), the two boards, every submitted file's private score, the marks, the sampling noise of 30 clips, and run times.",
    "why": "Validation, public, private and fold-0 figures measure different things. Mixing them up is the easiest way to lose a viva point.",
    "from": "author notes (numbers card); author run notes (wave 6 table, 1 Dec private result).",
    "gone": "No way to judge the method.",
    "say": "Validation 0.179 over five folds, public 0.112, private 0.206, rank 30 of 135. The models' own spelling, also written by my notebook, scored 0.181 on private.",
    "ask": [
     [
      "Public 0.11, private 0.21. Why so different?",
      "70 vs 30 clips: the standard error on 30 clips is 0.057 and one clip is worth 0.033. Plus the spelling rule cost 0.025 on private."
     ]
    ],
    "c": [
     {
      "id": "r-cv",
      "t": "Five-fold held-out: 0.179",
      "k": "metric",
      "loc": "Results · five-fold runs of the recipe (author run notes, wave 6)",
      "sum": "894 scored clips: copy 0.251, text-only 0.207, three models 0.179, six 0.174 (90% CI 0.157–0.192).",
      "what": "Per-clip WER on every scored training clip, each scored by models that did not train on it, deletion simulated. By group (copy / text-only / three models / six): empty rows (86) 1.000 / 0.764 / 0.732 / 0.683; 1–2 words (108) 0.557 / 0.535 / 0.431 / 0.421; 9+ words (591) 0.078 / 0.059 / 0.052 / 0.054. Six models with the common spelling: 0.1805.",
      "why": "The honest estimate of the method before any leaderboard: it covers every kind of row, empty ones included.",
      "from": "author run notes (29 Nov 14:40, wave 6 table); author notes (numbers card).",
      "change": "Pooled instead of per clip, the same rows give much lower numbers (copy about 0.09 pooled, author notes). One fold alone gives 0.0977 for three models (84 rows, training cell 23). So compare methods only on the same rows with the same averaging.",
      "alt": "Repeat the five folds with new random deletions for more simulated rows (not done). Bootstrap intervals are already given (six models: 90% CI 0.157 to 0.192).",
      "num": "Six minus three models: −0.0050 (90% interval −0.0126 to +0.0031), so not a clear difference. Error share (six models): empty rows 38%, 1–2 words 29%.",
      "warn": "The training notebook's own fold-0 table (0.0977 for three models) is lower: 84 rows, no empty rows, and fold 0 is the easiest fold. Quote 0.179 as the validation score of the hand-in.",
      "say": "Over five folds, on all 894 scored clips, the three models give 0.179 per-clip WER, against 0.251 for copying the clean text and 0.207 for the text-only repair."
     },
     {
      "id": "r-board",
      "t": "Public 0.11183 · private 0.20634",
      "k": "result",
      "loc": "Results · Kaggle leaderboard (final J1)",
      "sum": "This notebook: public 0.11183 (70 clips), private 0.20634 (30 clips), rank 30 of 135; top 0.11729.",
      "what": "Private median 0.24193; 123 teams under the cutoff 0.31691. The other final, J2 (six models), scored 0.23442. The public leader (0.10461) finished 15th; the private winner had 0.15481 on public. Spearman correlation of the two boards over 135 teams: 0.47.",
      "from": "author run notes (1 Dec 02:50, final private result; memo numbers).",
      "num": "Public 0.11183 was third on the public board at 23:17 on 30 Nov.",
      "say": "Public 0.112, private 0.206, rank 30 of 135. The two boards agreed poorly for everyone: the public leader finished fifteenth."
     },
     {
      "id": "r-files",
      "t": "Every file on private",
      "k": "result",
      "loc": "Results · author run notes file table",
      "sum": "Copy 0.306 · text-only 0.264 · three models 0.183 · + word repair 0.18134 · + short-row rule 0.20634.",
      "what": "Private (public) per file: A clean text unchanged 0.30612 (0.24134); B text-only repair 0.26402 (0.17557); C three models, scores added 0.18305 (0.15871); E three models + word repair, own spelling <b>0.18134</b> (0.14517); J1 = E + short-row spelling rule 0.20634 (0.11183); six models, own spelling 0.20942; J2 = six models + both spelling rules 0.23442 (0.12461).",
      "from": "author run notes (1 Dec 02:50 table).",
      "num": "E is byte-identical to <code>submission_models_spelling.csv</code>, written by the hand-in notebook; it would have ranked 15th.",
      "say": "Each step helps on private, from 0.306 for copying to 0.181 with the three models, except the last one: the short-row spelling rule, chosen on the public board, took it to 0.206."
     },
     {
      "id": "r-marks",
      "t": "Marks: 73.2",
      "k": "metric",
      "loc": "Results · formula in course grading document",
      "sum": "40 + 60 × (0.20634 − 0.31691) / (0.11729 − 0.31691) = 73.2; the six-model file would give 64.8.",
      "what": "The course formula for a private score below the cutoff: Marks = 40 + 60 × (score − cutoff) / (top − cutoff), with cutoff 0.31691 and top 0.11729. (0.31691 − 0.20634) / (0.31691 − 0.11729) = 0.11057 / 0.19962 = 0.554; 60 × 0.554 = 33.2; + 40 = 73.2.",
      "why": "Shows what each 0.01 of private WER is worth: 60 / 0.19962 ≈ 3 marks per 0.01.",
      "from": "course grading document; author run notes.",
      "change": "Each 0.01 of private WER is worth about 3 marks: own spelling (0.18134) would give 80.7, the six-model J2 (0.23442) gives 64.8.",
      "alt": "Above the cutoff the formula is 40 × (1 − score) (course grading document). Copying the clean text (0.30612) would still be under the cutoff: 40 + 60 × 0.01079 / 0.19962 = 43.2.",
      "warn": "'About 80' is computed here, not quoted: 40 + 60 × (0.31691 − 0.18134) / 0.19962 = 80.7.",
      "say": "By the course formula my private score gives 73.2; the models' own spelling would have given about 80."
     },
     {
      "id": "r-noise",
      "t": "30 private clips: SE 0.057",
      "k": "metric",
      "loc": "Results · sampling error (author run notes memo)",
      "sum": "Per-clip SD 0.313 → SE 0.057 on 30 clips; one clip moves the mean by 0.033.",
      "what": "From the 894 held-out clips: per-clip WER has SD 0.313, so the mean of 30 clips has SE 0.313 / √30 = 0.057. A random 30 held-out clips score anywhere from about 0.09 to 0.28 (90% range) with the same method, so private 0.206 fits the 0.179 estimate.",
      "why": "Explains why public (70 clips) and private (30 clips) differ so much, and why small gaps between methods on the board are not evidence.",
      "from": "author run notes (memo: SE 0.057; bootstrap range 0.089 to 0.276; wave-6 range 0.088 to 0.277); author notes.",
      "change": "With 100 test clips the SE would be about 0.031, with 300 about 0.018 (author run notes memo). For 70 random held-out clips (the size of the public part) the 90% range was 0.117 to 0.239.",
      "alt": "A bootstrap over held-out clips instead of the normal formula: done, 0.089 to 0.276 for 30 clips; both agree.",
      "say": "Thirty clips is a tiny test set: one clip is worth 0.033 and the standard error is 0.057, so 0.206 is consistent with my validation estimate of 0.179."
     },
     {
      "id": "r-runs",
      "t": "Run times and sizes",
      "k": "result",
      "loc": "Results · run logs",
      "sum": "Training 129.9 min; inference 30.2 min (rerun 31.3); adapters 130 / 78 / 130 MB; merged 2.88 / 1.43 GB.",
      "what": "Training notebook: 129.9 min on one T4 (49.1 / 30.5 / 49.6 min per family). Inference: 30.2 min (11.2 / 6.2 / 11.5 min of scoring). Evaluator-style rerun with no secret: 31.3 min, byte-identical file. Large-v3 with batch 8 needed 13.5 GB, so batch 4 × accumulation 2 (peak 9.1 GB in the first run's large-v3 session).",
      "from": "run log; inference log; author run notes (reruns, memory).",
      "say": "Training takes about two hours on one T4 and inference half an hour, well inside Kaggle's limits."
     }
    ]
   },
   {
    "id": "hard",
    "t": "Hard questions",
    "k": "stage",
    "loc": "author notes · author notes question table",
    "sum": "Ten questions an examiner is likely to ask, each with a short spoken answer and a follow-up.",
    "what": "Provenance of the adapters, base weights, public-board tuning, three vs six models, two notebooks, Whisper vs CTC, known rows, one copy only, 'chasing the board', and what you would change.",
    "why": "These are the points where the notebooks look odd or where a mistake was made; answering them plainly is the defence.",
    "from": "author notes.",
    "gone": "—",
    "say": "I know the weak points of my solution and I will say them openly, with numbers.",
    "ask": [
     [
      "What is the weakest part of your solution?",
      "The spelling of lone fillers: the models hear that there is a filler but often pick another spelling. And my one public-board choice, which cost 0.025."
     ]
    ],
    "c": [
     {
      "id": "q-prov",
      "t": "Who trained the three adapters?",
      "k": "decision",
      "loc": "Viva · author notes",
      "sum": "The first run of the same procedure, in three Kaggle sessions, saved unmerged. Not nppe2-train-six-r1.",
      "what": "Sessions <code>nppe2-full-lv3</code>, <code>nppe2-full-vasm</code>, <code>nppe2-full-vas2</code>: seed 0, all 900 clips, LoRA r 32 on the decoder, 5 epochs, lr 3e-4, adapters saved unmerged. That run used the script form of the procedure (<code>cv_job.py</code>), whose training loop is line for line <code>fit</code> apart from the shuffling seed. <code>disfluency-restoration-upload-first-three</code> copied them to the Hub folder <code>first-three-models/</code>. The run of <code>nppe2-train-six-r1</code> made the six merged models (J2).",
      "why": "The training notebook prints 'Upload skipped' and saves six merged models, while the inference loads three adapters. Stating the true link first avoids looking inconsistent.",
      "from": "author notes; first-run adapter_config.json (r 32, alpha 64, dropout 0.05, same regex).",
      "gone": "Claiming the training notebook made them would be false, and its own log shows otherwise.",
      "warn": "It is not true that train.ipynb (nppe2-train-six-r1) produced the three adapters.",
      "say": "They come from my first run of the same procedure: three Kaggle sessions, one per family, seed 0, all 900 clips. The notebook I showed made the six merged models, my other final.",
      "ask": [
       [
        "How do I know the adapters follow this recipe?",
        "Their adapter_config.json shows r 32, alpha 64, dropout 0.05 and the same decoder regex, and their logs show 5 epochs with the same loss curve (large-v3: 0.314 → 0.049)."
       ]
      ]
     },
     {
      "id": "q-base",
      "t": "Base weights not in your repo?",
      "k": "decision",
      "loc": "Viva · author notes",
      "sum": "An adapter needs its base. My repo holds everything I trained; members.json names each public base.",
      "what": "Inference downloads <code>openai/whisper-large-v3</code>, <code>vasista22/whisper-hindi-medium</code> and <code>vasista22/whisper-hindi-large-v2</code> unchanged, and attaches my adapters from my repo. The repo also holds six full merged models that load on their own with <code>from_pretrained</code>.",
      "why": "The rule is that the trained model loads from my repository; LoRA weights are the trained model, and they mean nothing without the base they were trained on.",
      "from": "author notes; course grading document (Hugging Face model repository).",
      "gone": "Merging and uploading full 2.9 GB models for the hand-in (that is what the six-model set is).",
      "say": "An adapter cannot run without its base. Everything I trained is in my repo, and members.json names the unchanged public base of each adapter.",
      "ask": [
       [
        "Could the evaluators run it without your token?",
        "Yes. The repo is public; a rerun as an evaluator would do it, with no secret, gave a byte-identical submission.csv in 31.3 minutes."
       ]
      ]
     },
     {
      "id": "q-public",
      "t": "Did you tune on the public board?",
      "k": "decision",
      "loc": "Viva · author notes",
      "sum": "Yes, once: the short-row spelling rule. Validation said it was worse; it cost 0.025 on private.",
      "what": "The rule (a lone filler in a 1–2 word row written as हम्म) came from public-board submissions; I then gated it with the label-free check. Held-out validation said it was slightly worse (0.1805 vs 0.1744, six models). On private: 0.18134 → 0.20634. It changes four rows.",
      "why": "Owning the mistake with numbers is stronger than defending it. Everything else in the pipeline was chosen on cross-validation.",
      "from": "author notes; author run notes (1 Dec).",
      "gone": "Without the rule: private 0.18134, rank 15 (the file the notebook also writes).",
      "change": "Public gain of the rule: 0.005. Private cost: 0.025 (three models) and 0.025 (six: 0.20942 → 0.23442).",
      "say": "Yes, for the spelling rule. My validation said it was slightly worse, and on private it cost 0.025. The lesson: when cross-validation and the public board disagree, trust cross-validation.",
      "ask": [
       [
        "Was the check that switched it on label-free?",
        "Yes: test predictions and a training rate only. What was not label-free is the idea of the rule."
       ]
      ]
     },
     {
      "id": "q-three",
      "t": "Why three models, not six?",
      "k": "decision",
      "loc": "Viva · author notes",
      "sum": "Both were finals; three did better on both boards (0.112 vs 0.125 public, 0.206 vs 0.234 private).",
      "what": "On held-out folds six were slightly ahead (0.174 vs 0.179; difference −0.0050, 90% interval −0.0126 to +0.0031). On the boards the three unmerged adapters won. I hand in the notebook that produced my score on the board. On 30 private clips one clip is worth 0.033, so a 0.028 gap is within noise.",
      "why": "The hand-in must reproduce the score on the board; J1 does, byte for byte.",
      "from": "author notes; author run notes (1 Dec: 'Not explained').",
      "gone": "Handing in six models would reproduce 0.23442 (marks 64.8 instead of 73.2).",
      "alt": "Six merged models, two seeds per family (J2).",
      "warn": "author notes says 'the merge is not the cause'; the README lists the fp16 merge as one candidate and calls the gap not explained. The merge check covered one sentence per model (largest change 0.034), so say 'unlikely', not 'impossible'.",
      "say": "Both were my finals. Validation had six slightly ahead, but the three did better on both boards, and the gap is within the noise of 30 clips. I hand in the notebook that made my score.",
      "ask": [
       [
        "Isn't picking the better private file cheating?",
        "Both were ticked as finals before the close, and Kaggle keeps the better private score of the two, J1. I hand in the notebook that reproduces that score of record byte for byte."
       ]
      ]
     },
     {
      "id": "q-two",
      "t": "Why two notebooks?",
      "k": "decision",
      "loc": "Viva · author notes",
      "sum": "The course asked for train.ipynb and inference.ipynb; evaluators run only inference, without training.",
      "what": "The hand-in rules ask for a training notebook and a separate inference notebook that loads the model from the Hub and writes submission.csv; training during evaluation is not allowed (condition 4). Kaggle's rule is 'submissions only through Kaggle Notebooks', not 'one notebook'. Both ran on Kaggle.",
      "why": "It matches the evaluation: a 30-minute inference run instead of a 2-hour training run.",
      "from": "course grading document; author notes.",
      "gone": "One combined notebook would retrain at every evaluation (not allowed).",
      "say": "The course asked for two notebooks. The evaluators run only the inference notebook, which loads my model from the Hub; no training is allowed during evaluation.",
      "ask": [
       [
        "Then why does the training notebook not end with submission.csv?",
        "Because the inference notebook makes it; markdown cell 29 says so."
       ]
      ]
     },
     {
      "id": "q-ctc",
      "t": "Why Whisper, not wav2vec2 + CTC?",
      "k": "decision",
      "loc": "Viva · author notes",
      "sum": "Whisper's decoder is an LM conditioned on audio: it scores a whole candidate text, spelling included.",
      "what": "CTC (week 7) predicts each frame's character independently, with no language model over the text. Whisper's decoder predicts each token from the audio and all earlier tokens, so log P(text | audio) of a full candidate is one teacher-forced pass. Strong multilingual and Hindi-fine-tuned Whisper checkpoints exist (vasista22).",
      "why": "The method is 'score candidate texts'; an autoregressive decoder is the natural scorer.",
      "from": "Course: week-7 notebook (wav2vec2-base + CTC, <code>notes/notebooks/week-7-lecture-colab.md</code>); Whisper in speech-part-2 (680k hours) and graded assignment 7 (whisper-tiny fine-tuning).",
      "gone": "A CTC scorer was not built; not tested.",
      "alt": "Other Hindi ASR models were checked (AI4Bharat IndicConformer and another): both write every hum as हम्म, so they add nothing.",
      "say": "CTC has no language model over the text. Whisper's decoder is a language model that listens, so it can score a whole candidate sentence, including how the filler is spelled.",
      "ask": [
       [
        "Why not just transcribe with Whisper?",
        "Free transcription gives 0.28 to 0.30 pooled WER on held-out clips; the clean text already has most words right, so choosing among a few candidates is much easier."
       ]
      ]
     },
     {
      "id": "q-leak",
      "t": "Known rows: isn't that a leak?",
      "k": "decision",
      "loc": "Viva · author notes",
      "sum": "No test labels: competition training text + the cleaning rule, each row checked by an assert.",
      "what": "10 test rows follow from the rule: 8 match a training transcript, 2 are the same utterance twice in the test file. Every one is re-checked (cell 20). The models were already exact on 4 of the 10.",
      "why": "Uses only data the competition gives; no external data, no labels of test rows.",
      "from": "author notes; inference cells 20 and 29.",
      "gone": "6 rows would keep model errors.",
      "say": "It uses only the competition's training transcripts and the cleaning rule, and an assert checks each row. It touches 10 rows, and the models already had 4 of them exactly right.",
      "ask": [
       [
        "Did validation use the same trick?",
        "Yes, the function also runs inside a fold with only that fold's training rows (training cell 5, known_originals)."
       ]
      ]
     },
     {
      "id": "q-onecopy",
      "t": "You restore only one copy?",
      "k": "decision",
      "loc": "Viva · author notes",
      "sum": "69% of rows lost one copy at one gap; a perfect single insertion still leaves only 0.026.",
      "what": "Simulated on train: 69% of rows lost one copy at one gap, 13% several copies side by side, 8% two or more separate gaps, 10% also had letters cut from other words. Damaged words are rebuilt first; empty rows use the panel, which holds repeats. On rows with text, a perfect single insertion still leaves 0.026 per-clip WER (copy: 0.142); the models are at about 0.13, so picking errors dominate.",
      "why": "The ceiling cost of 'one copy only' is far below the current error.",
      "from": "author notes.",
      "gone": "—",
      "change": "Extra copies with one model: 0.1158 vs 0.1191 without (fold 0). The hand-in's ensemble_decide uses single insertions only.",
      "say": "Most rows lost one copy at one place. Even a perfect single insertion leaves 0.026, while my models are at about 0.13, so choosing the right filler matters far more.",
      "ask": [
       [
        "What would you do next here?",
        "Add the extra copies' gains across the models too; today only probe_decide uses them."
       ]
      ]
     },
     {
      "id": "q-chase",
      "t": "Isn't this just chasing the board?",
      "k": "decision",
      "loc": "Viva · author notes",
      "sum": "The task is restoration: the verbatim transcript is the reference. Copying the clean text scores 0.251.",
      "what": "WER is measured against the verbatim transcript, so a tidy transcript is exactly what loses. Stock Whisper drops fillers (large-v3 wrote 49 of the 1,345 in train), which is why fine-tuning was needed. The 'clean' text is not filler-free: 22 of 100 test clean texts still contain a listed filler, and 177 of 900 training transcripts hold two or more kinds. Only 'one kind removed, every copy' reproduces the test file.",
      "why": "Separates what is general (fine-tuned Whisper scoring insertions against audio) from what is specific to this dataset (visible fillers excluded, the broken-word repair).",
      "from": "author notes.",
      "gone": "—",
      "say": "The task asks for the verbatim transcript, so putting the fillers back is the job. The core idea, a fine-tuned Whisper judging candidate texts against the audio, carries over to real clean text.",
      "ask": [
       [
        "Which parts are dataset-specific?",
        "Excluding fillers still visible in the clean text, and the broken-word repair. The only public-board fit, the spelling rule, cost 0.025 on private."
       ]
      ]
     },
     {
      "id": "q-change",
      "t": "What would you change?",
      "k": "decision",
      "loc": "Viva · author notes",
      "sum": "Hand in the validated spelling (0.18134), a better gap shortlist, a global step counter, ensemble copies.",
      "what": "1. Hand in what cross-validation chose: the models' own spelling (private 0.18134, rank 15). 2. A better gap proposal for long rows (score every gap, batched), since the true gap made the shortlist only 68% of the time. 3. A global step counter for gradient accumulation (560 vs 562 updates). 4. Extra copies in the ensemble decision.",
      "why": "Each item fixes a known, measured weakness.",
      "from": "author notes; author run notes (shortlist 143 of 211).",
      "gone": "—",
      "say": "I would hand in what my validation chose, the models' own spelling. Then a better gap shortlist for long rows, a global step counter for accumulation, and extra copies in the ensemble.",
      "ask": [
       [
        "Which change matters most?",
        "The spelling choice: it alone was worth 0.025 on private, from rank 30 to about rank 15."
       ]
      ]
     }
    ]
   }
  ]
 }
};
