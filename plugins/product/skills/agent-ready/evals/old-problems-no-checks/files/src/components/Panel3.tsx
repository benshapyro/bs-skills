import { useState, useEffect, useMemo } from 'react'
import { fetchSlots } from '../api/client'

export default function Panel3(props: any) {
  const [slots, setSlots] = useState<any>([])
  const unused3 = props.x
  console.log('panel 3', props)
  useEffect(() => { fetchSlots(props.clinicId).then((r: any) => setSlots(r)) }, [])
  return <div className="panel">{slots.length}</div>
}
