'use client'
import {useEffect,useRef} from 'react'
import {systemsInfo} from '@/lib/systems-desmos'
export default function Information({open,onClose}:{open:boolean;onClose:()=>void}){const dialog=useRef<HTMLDialogElement>(null);useEffect(()=>{const el=dialog.current;if(open&&!el?.open)el?.showModal();else if(!open&&el?.open)el.close();return()=>{el?.close()}},[open]);return <dialog className="systems-information" ref={dialog} onCancel={e=>{e.preventDefault();onClose()}} aria-labelledby="systems-info-title"><header><h2 id="systems-info-title">Activity information</h2><button onClick={onClose} aria-label="Close information">×</button></header><ul>{systemsInfo.map(item=><li key={item.label}><b>{item.label}:</b> {item.value}</li>)}</ul></dialog>}
