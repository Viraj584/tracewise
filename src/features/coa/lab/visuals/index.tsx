import type { Inputs, Step } from '../model'
import { Addressing8086Visual } from './Addressing8086Visual'
import { BaseConverterVisual } from './BaseConverterVisual'
import { BoothVisual, DivisionVisual } from './BoothDivisionVisual'
import { CacheVisual } from './CacheVisual'
import { IeeeVisual } from './IeeeVisual'
import { IoInterleavedVisual } from './IoInterleavedVisual'
import { LogicGateVisual } from './LogicGateVisual'
import { PagingVisual } from './PagingVisual'
import { PipelineVisual } from './PipelineVisual'
import { SignedVisual } from './SignedVisual'

export interface SimulatorVisualProps {
  labId: string
  inputs: Inputs
  steps: Step[]
  position: number
  onEditInputs: (values: Inputs, final?: boolean) => void
  onSelectStep: (stepIndex: number) => void
}

export function SimulatorVisual({
  labId,
  inputs,
  steps,
  position,
  onEditInputs,
  onSelectStep,
}: SimulatorVisualProps) {
  switch (labId) {
    case 'bases':
      return <BaseConverterVisual steps={steps} position={position} inputs={inputs} />
    case 'signed':
      return <SignedVisual steps={steps} position={position} inputs={inputs} />
    case 'booth':
      return <BoothVisual steps={steps} position={position} inputs={inputs} />
    case 'division':
      return <DivisionVisual steps={steps} position={position} inputs={inputs} />
    case 'ieee':
      return (
        <IeeeVisual
          steps={steps}
          position={position}
          onChangeWord={(word) => onEditInputs({ mode: 'Decode', word }, true)}
        />
      )
    case 'logic':
      return (
        <LogicGateVisual
          inputs={inputs}
          steps={steps}
          position={position}
          onToggleInput={(key) => onEditInputs({ [key]: inputs[key] === '1' ? '0' : '1' })}
        />
      )
    case 'cache':
      return <CacheVisual inputs={inputs} steps={steps} position={position} />
    case 'paging':
      return <PagingVisual inputs={inputs} steps={steps} position={position} />
    case 'pipeline':
      return <PipelineVisual inputs={inputs} steps={steps} position={position} />
    case '8086':
      return <Addressing8086Visual inputs={inputs} steps={steps} position={position} />
    case 'io':
      return (
        <IoInterleavedVisual
          inputs={inputs}
          steps={steps}
          position={position}
          onSelectStep={onSelectStep}
        />
      )
    default:
      return null
  }
}
