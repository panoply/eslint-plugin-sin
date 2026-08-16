const foo = () => []
const button = s((attrs, children) =>
  Button({
    reset: true,
    ...attrs
  },
    [
      foo
    ]
  )
)
