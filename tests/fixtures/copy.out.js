export default s(({
  text,
  copy,
  icon = true,
  tooltip = true,
  ...attrs
}, [
  clipboard = copy || text,
  ...xs
]) => {

  const copied = s.live(false)

  return () => s`button
    d inline-flex
    gap 8
    w fit-content
    ai center
    jc start
    c $grey
    cursor pointer
    transition color $d

    :hover > .text {
      c black
      border-color $grey
    }
  `({
    ...attrs,
    type    : 'button',
    onclick : (e, ...args) => {
      attrs.onclick && attrs.onclick(e, ...args)
      e.preventDefault()
      e.stopPropagation()
      navigator.clipboard
        .writeText(clipboard)
        .then(() => (copied(true), setTimeout(() => copied(false), 2000)))
        .catch(e => { throw e })
    }
  },
    icon && Icon.copy.light`
      w 1em
      h 1em
    `({
      dom: tooltip && Tooltip({
        trigger: dom => dom.parentElement
      },
        view(copied.if(true, 'Copied', 'Copy'))
      )
    }),
    Ellipsis`.text
      fs inherit
      w fit-content
      border-bottom 2 dotted #ccc
      transition all $d
    `({

      dom: !icon && Tooltip(
        view(copied.if(true, 'Copied', 'Copy'))
      )
    },
      text || clipboard || xs
    )
  )
})
