import { useState, useEffect, useMemo } from 'react'
import { fetchSlots } from '../api/client'

export default function Panel1(props: any) {
  const [slots, setSlots] = useState<any>([])
  const unused1 = props.x
  console.log('panel 1', props)
  useEffect(() => { fetchSlots(props.clinicId).then((r: any) => setSlots(r)) }, [])
  return <div className="panel">{slots.length}</div>
}
