interface ReferenceTable {
  title: string
  headings: string[]
  rows: string[][]
}

export const tables: Record<string, ReferenceTable> = {
  '8086': {
    title: 'Recognising an operand in assembly',
    headings: ['Operand form', 'Example', 'Where the value comes from'],
    rows: [
      ['Immediate', 'MOV AX, 10H', 'Literal in the instruction'],
      ['Register', 'MOV AX, BX', 'Register file'],
      ['Direct', 'MOV AX, [1234H]', 'Memory at DS:1234H'],
      ['Register indirect', 'MOV AX, [SI]', 'Memory at DS:SI'],
      ['Based', 'MOV AX, [BP+4]', 'Stack memory at SS:(BP+4)'],
      ['Indexed', 'MOV AX, [DI+8]', 'Memory at DS:(DI+8)'],
      ['Based indexed', 'MOV AX, [BX+SI]', 'Memory at DS:(BX+SI)'],
      ['Based indexed with displacement', 'MOV AX, [BX+SI+4]', 'Memory at DS:(BX+SI+4)'],
      ['String', 'MOVSB', 'Copy DS:SI to ES:DI, then increment or decrement SI and DI according to DF'],
      ['I/O port', 'IN AL, DX', 'Read port DX in the separate I/O address space'],
      ['Relative', 'JNZ label', 'Target from next IP and signed displacement'],
      ['Implied', 'CLC', 'Carry flag named implicitly by the opcode'],
    ],
  },
  control: {
    title: 'Reading a control-store word',
    headings: ['Field', 'Example meaning'],
    rows: [
      ['Source select', 'Place MDR on the internal bus'],
      ['ALU function', 'Add the bus value to the accumulator'],
      ['Destination enable', 'Latch the ALU output into AC'],
      ['Sequencing', 'Return to fetch, or branch to a microroutine on a selected flag'],
    ],
  },
  '386': {
    title: 'The same 80386DX in three operating modes',
    headings: ['Mode', 'Address formation', 'Protection'],
    rows: [
      ['Real', 'Ordinary segment base = segment × 16', 'No protected-mode descriptor isolation'],
      ['Protected', 'Selector and descriptor, optionally followed by paging', 'Segment limits, privilege checks and optional page permissions'],
      ['Virtual 8086', 'Real-mode-style segment base, optionally followed by paging', 'A protected-mode monitor supervises the task'],
    ],
  },
  buses: {
    title: 'Expansion bus examples',
    headings: ['Interface', 'Transfer arrangement', 'Configuration and capacity example'],
    rows: [
      ['ISA', 'Shared parallel expansion bus', 'Classic PC/AT cards use up to 16 data bits and often require manual settings.'],
      ['PCI', 'Shared parallel transactions initiated by a master', 'A 32-bit, 33 MHz bus transfers about 132 MB/s before overhead. Configuration space describes each function.'],
      ['PCI Express', 'Serial point-to-point lanes through switches', 'Links negotiate lane count and signalling rate. Devices retain the PCI configuration model.'],
      ['USB', 'Host-scheduled transfers to device endpoints', 'Devices enumerate on connection. USB 2.0 high-speed signalling is 480 Mb/s before overhead.'],
    ],
  },
  flynn: {
    title: 'Classify at a chosen level of the machine',
    headings: ['Class', 'Instructions', 'Data', 'Example'],
    rows: [
      ['SISD', 'One stream', 'One stream', 'Simple scalar uniprocessor'],
      ['SIMD', 'One stream', 'Several streams', 'Packed arithmetic on vector lanes'],
      ['MISD', 'Several streams', 'One stream', 'Distinct processing functions fed the same input stream'],
      ['MIMD', 'Several streams', 'Several streams', 'Multicore workers or cluster nodes'],
    ],
  },
}
