sql`
  select 1
`
.then(([{ order_id }]) =>
  s.route('/orders/' + order_id)
)
