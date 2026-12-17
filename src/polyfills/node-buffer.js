import { Buffer as BufferPolyfill } from 'buffer';

const BufferImpl = globalThis.Buffer || BufferPolyfill;
if (!globalThis.Buffer) globalThis.Buffer = BufferImpl;

export { BufferImpl as Buffer };
