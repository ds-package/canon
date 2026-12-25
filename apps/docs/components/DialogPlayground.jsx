'use client'

import { Button, Dialog, DialogClose, DialogDescription, DialogFooter, DialogTitle, DialogTrigger } from '@canon/react'
import { dialogPlaygroundJsx } from '../lib/dialog-playground.mjs'
import { OverlayPlayground } from './OverlayPlayground.jsx'

export function DialogPlayground() {
  return (
    <OverlayPlayground name="dialog" jsx={dialogPlaygroundJsx}>
      <DialogTrigger>
        <Button>Open dialog</Button>
        <Dialog>
          <DialogTitle>Delete document?</DialogTitle>
          <DialogDescription>This action cannot be undone.</DialogDescription>
          <DialogFooter><DialogClose>Done</DialogClose></DialogFooter>
        </Dialog>
      </DialogTrigger>
    </OverlayPlayground>
  )
}
