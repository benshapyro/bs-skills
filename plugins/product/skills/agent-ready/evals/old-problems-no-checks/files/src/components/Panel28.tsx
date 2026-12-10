import { useState, useEffect, useMemo } from 'react'
import { fetchSlots } from '../api/client'

export default function Panel28(props: any) {
  const [slots, setSlots] = useState<any>([])
  const unused28 = props.x
  console.log('panel 28', props)
  useEffect(() => { fetchSlots(props.clinicId).then((r: any) => setSlots(r)) }, [])
  return <div className="panel">{slots.length}</div>
}
