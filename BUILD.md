# Build notes

- Competition opened 2026-12-18T20:00:00Z; this repository and its
  session were created after opening, on 2026-12-19 (Asia/Shanghai).
- Pool floor: 2130763312912814529, re-verified unchanged in the kit.
  The pool was re-listed from the @makefunai profile on 2026-12-19;
  the newest posts carried far fewer likes than the four selected, so
  the highest-exposure four were kept.
- Play codes were fetched from the official API before posting and
  written only into the posts themselves.
- Drafts were checked against the twenty entry posts of the previous
  five fields (20261213-20261217): no exact duplicate, maximum
  word-set Jaccard 0.22 after stripping links, mentions and codes.
- Posts were made from the laptop browser under a single-task lock;
  each answered pool post showed a filled pink heart before quoting.
- Every post was read back through FxTwitter's public read: author,
  quoted pool id, bounty link, tag and play code all verified.
- `main.ts` was written fresh in this session, then revised once to
  add a self-test of its audit and twitter.com address support. Local
  double run: both outputs byte-identical to `POSTS.json`
  (sha256 37e82f158f5cfaefa58d4ca4106cd9086480f307363c8c5bd925db6779c1b8cd).
