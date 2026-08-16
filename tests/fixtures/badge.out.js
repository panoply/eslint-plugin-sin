Badge.count = s(({}, [count]) =>
  Badge(
    count < 100 ? count
    : count < 1e3 ? '99+'
    : count < 1e6 ? Math.floor(count / 1e3) + 'k'
    : Math.floor(count / 1e5) / 10 + 'm'
  )
)
