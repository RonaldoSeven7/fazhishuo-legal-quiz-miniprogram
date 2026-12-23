module.exports = {
  configureWebpack: {
    module: {
      rules: [
        {
          test: /\.(mp4)(\?.*)?$/,
          use: [{
            loader: 'file-loader',
            options: {
              name: 'static/[name].[ext]'
            }
          }]
        }
      ]
    }
  }
}