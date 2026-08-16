function kmb(x) {
  return x < 100
    ? x
      : x < 1e3
        ? '99+'
    : 'lots'
}
