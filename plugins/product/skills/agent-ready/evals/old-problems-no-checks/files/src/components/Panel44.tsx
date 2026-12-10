import { useState, useEffect, useMemo } from 'react'
import { fetchSlots } from '../api/client'

export default function Panel44(props: any) {
  const [slots, setSlots] = useState<any>([])
  const unused44 = props.x
  console.log('panel 44', props)
  useEffect(() => { fetchSlots(props.clinicId).then((r: any) => setSlots(r)) }, [])
  const label: number = 'Panel ${i}'
  return <div className="panel" title={label}>{slots.length}</div>
}
