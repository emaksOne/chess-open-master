import { describe, expect, it } from 'vitest';
import { createSseParser } from './sse';

describe('createSseParser', () => {
  it('parses complete events from one chunk', () => {
    const parser = createSseParser();
    expect(parser.push('data: {"type":"text","delta":"Hi"}\n\ndata: {"type":"done"}\n\n')).toEqual([
      { type: 'text', delta: 'Hi' },
      { type: 'done' },
    ]);
  });

  it('buffers an event split across chunks', () => {
    const parser = createSseParser();
    expect(parser.push('data: {"type":"annotate","arrows":[{"from":"e2",')).toEqual([]);
    expect(parser.push('"to":"e4","color":"green"}],"highlights":[]}\n')).toEqual([]);
    expect(parser.push('\n')).toEqual([
      { type: 'annotate', arrows: [{ from: 'e2', to: 'e4', color: 'green' }], highlights: [] },
    ]);
  });

  it('accepts CRLF line endings and ignores comments and non-data fields', () => {
    const parser = createSseParser();
    expect(parser.push(': keep-alive\r\n\r\nevent: x\r\ndata: {"type":"done"}\r\n\r\n')).toEqual([{ type: 'done' }]);
  });

  it('turns unparseable data into an error event', () => {
    const parser = createSseParser();
    expect(parser.push('data: not json\n\n')).toEqual([{ type: 'error', message: 'Malformed event from server' }]);
  });
});
