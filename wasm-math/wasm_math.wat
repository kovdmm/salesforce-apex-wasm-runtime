(module
  (type (;0;) (func (param i32 i32) (result i32)))
  (type (;1;) (func))
  (memory (;0;) 16)
  (export "memory" (memory 0))
  (export "add" (func 0))
  (func (;0;) (type 0) (param i32 i32) (result i32)
    call 1
    unreachable
  )
  (func (;1;) (type 1)
    unreachable
  )
)
