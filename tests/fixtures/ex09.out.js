s``({
  key: 1
}, (x, i, xs) =>
  s``({
    key:2
  },
    s``(
      x.foo
    ),
    s`
      c red
    `(
      x.bar
    ),
    s`
      c green
    `(
      x.baz
    )
  )
)
