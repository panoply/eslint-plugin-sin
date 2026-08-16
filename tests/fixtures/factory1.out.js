const button = s((attrs, children) =>
  Button({
    reset: true,
    ...attrs
  },
    children || Icon.more
  )
)
