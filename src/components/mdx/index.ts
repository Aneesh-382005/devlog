/** Components every post can use without an import. One-off widgets live in the post's own folder. */
import Note from './Note.astro';
import RunTool from './RunTool.astro';
import Term from './Term.astro';
import Key from './Key.astro';
import TalkLinks from './TalkLinks.astro';
import Probe from './Probe.astro';
import Callout from './Callout.astro';
import Tradeoff from './Tradeoff.astro';
import Sidenote from './Sidenote.astro';
import Stat from './Stat.astro';
import Stats from './Stats.astro';
import Plate from './Plate.astro';
import BeforeAfter from './BeforeAfter.astro';
import Sequence from './Sequence.astro';
import Scrubber from './Scrubber.astro';
import Timeline from './Timeline.astro';
import OutputDiff from './OutputDiff.astro';
import Replay from './Replay.astro';
import Chain from './Chain.astro';
import InstallButtons from './InstallButtons.astro';
import DraftOnly from './DraftOnly.astro';
import Console from './Console.astro';
import Diagram from './diagram/Diagram.astro';
import Node from './diagram/Node.astro';
import Wire from './diagram/Wire.astro';
import Region from './diagram/Region.astro';
import Txt from './diagram/Txt.astro';

export const mdxComponents = {
  Note, Term, Key, Probe,
  Callout, Tradeoff, Sidenote, Stat, Stats, Plate,
  BeforeAfter, Sequence, Scrubber, Timeline, OutputDiff, Replay, Chain, RunTool, TalkLinks, InstallButtons, DraftOnly, Console,
  Diagram, Node, Wire, Region, Txt,
};

export {
  Note, Term, Key, Probe,
  Callout, Tradeoff, Sidenote, Stat, Stats, Plate,
  BeforeAfter, Sequence, Scrubber, Timeline, OutputDiff, Replay, Chain, RunTool, TalkLinks, InstallButtons, DraftOnly, Console,
  Diagram, Node, Wire, Region, Txt,
};
