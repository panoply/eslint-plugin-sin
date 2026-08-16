s``({
  a: 1
},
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
)
