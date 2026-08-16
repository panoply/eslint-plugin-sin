Feedback`
  pr 8
  button {
    pe auto
    :hover > .icon { c $grey }
  }
  :hover > .clear {
    pe auto
    o 1
  }
`({
  anchor,
  feedback,
  select  : true,
  status  : () => status,
  message : () => message
},
  () => [
    (
      selected !== undefined &&
      onclear &&
      !focus &&
      !status &&
      !opened
    ) && s`button.clear
      o 0
      will-change opacity
      transition opacity $d
      .icon { w 21 }
    `({
      type     : 'button',
      tabindex : -1,
      dom      : Tooltip('Clear'),
      onclick  : e => {
        e.preventDefault()
        e.stopPropagation()
        return clear(e)
      }
    },
      Icon.close
    ),
    filter
      ? s`button
        pe auto
        :hover .icon { c $grey }
      `({
        type          : 'button',
        tabindex      : -1,
        onpointerdown : e => {
          e.preventDefault()
          e.stopPropagation()
          opened
            ? close()
            : focus
            ? open(item)
            : field.focus({ preventScroll: s.is.touch })
        }
      },
        Icon.search.light`.search d none`,
        Icon.adjust`.adjust d inline-flex; rotate 90`
      )
      : s`.chevron
        d inline-flex
        rotate 180
        transition rotate .2s
      `(
        Icon.chevron
      )
  ]
)
