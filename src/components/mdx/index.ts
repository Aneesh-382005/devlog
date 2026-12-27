/** Components every post can use without an import. One-off widgets live in the post's own folder. */
import Note from './Note.astro';
import RunTool from './RunTool.astro';
import Term from './Term.astro';
import Key from './Key.astro';
import TalkLinks from './TalkLinks.astro';
import Probe from './Probe.astro';
import Stat from './Stat.astro';
import Stats from './Stats.astro';
import Plate from './Plate.astro';
import Sequence from './Sequence.astro';
import Scrubber from './Scrubber.astro';
import Replay from './Replay.astro';
import InstallButtons from './InstallButtons.astro';
import DraftOnly from './DraftOnly.astro';
import Diagram from './diagram/Diagram.astro';
import Node from './diagram/Node.astro';
import Wire from './diagram/Wire.astro';
import Region from './diagram/Region.astro';
import Txt from './diagram/Txt.astro';

export const mdxComponents = {
  Note, Term, Key, Probe,
  Stat, Stats, Plate,
  Sequence, Scrubber, Replay, RunTool, TalkLinks, InstallButtons, DraftOnly,
  Diagram, Node, Wire, Region, Txt,
};

export {
  Note, Term, Key, Probe,
  Stat, Stats, Plate,
  Sequence, Scrubber, Replay, RunTool, TalkLinks, InstallButtons, DraftOnly,
  Diagram, Node, Wire, Region, Txt,
};
