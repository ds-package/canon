export const menuPlaygroundJsx = `import { Button, Menu, MenuItem } from '@canon/react'

<Menu trigger={<Button>문서 작업</Button>}>
  <MenuItem id="rename" onPress={() => setAction('이름 바꾸기')}>이름 바꾸기</MenuItem>
  <MenuItem id="duplicate" onPress={() => setAction('복제')}>복제</MenuItem>
  <MenuItem id="archive" disabled>보관</MenuItem>
</Menu>`
