s``({
  key: 1
},
  (x, i, xs) => s``({
    key:2,
    abc: 3,
    dom: () =>
      s``({
        title: 'x'
      },
        () => s``('foo')
      )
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
