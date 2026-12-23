import { Nyu, NyuScene } from '@uwusuite/design';

// The installer's moments, with the package's painted Nyu (poses in /nyu/, see main.tsx).
// Decorative only; the sentence beside the picture is the message.

// Height comes from the Stage box (smaller while the options are open).
const SIZE = 'h-full w-auto';

export const WelcomeScene = () => <Nyu pose="spiegel" className={SIZE} />;
export const WorkingScene = () => <Nyu pose="wartet" motion="bob" className={SIZE} />;
export const DoneScene = () => <NyuScene name="done" className={SIZE} />;
export const PuzzledScene = () => <Nyu pose="guckt" className={SIZE} />;
export const GoodbyeScene = () => <NyuScene name="goodbye" className={SIZE} />;
