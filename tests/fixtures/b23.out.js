sql`
  select 1
`
.then(a => b(
  a
))
.catch(e =>
  log(e)
)
