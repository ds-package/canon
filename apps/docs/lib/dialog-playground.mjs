export const dialogPlaygroundJsx = `import { Button, Dialog, DialogClose, DialogDescription, DialogFooter, DialogTitle, DialogTrigger } from '@canon/react'

<DialogTrigger>
  <Button>Open dialog</Button>
  <Dialog>
    <DialogTitle>Delete document?</DialogTitle>
    <DialogDescription>This action cannot be undone.</DialogDescription>
    <DialogFooter><DialogClose>Done</DialogClose></DialogFooter>
  </Dialog>
</DialogTrigger>`
