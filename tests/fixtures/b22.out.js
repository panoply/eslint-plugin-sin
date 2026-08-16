const onclick = () => {
  return sql`
    select 1
  `
  .then(([x]) =>
    go(x)
  )
}
