
const path = require("path");
const fs = require("fs");

module.exports = {
    entry: "./src/main.jsx",

    output: {
        path: path.resolve(__dirname, "dist"),
        filename: "bundle.js",
        clean: true
    },

    resolve: {
        extensions: [".js", ".jsx", ".json"]
    },

    module: {
        rules: [
            {
                test: /\.jsx?$/,
                exclude: /node_modules/,
                use: {
                    loader: "babel-loader",
                    options: {
                        presets: [
                            [
                                "@babel/preset-react",
                                { runtime: "automatic" }
                            ]
                        ]
                    }
                }
            },
            {
                test: /\.css$/i,
                use: ["style-loader", "css-loader"]
            },
            {
                test: /\.(png|jpg|jpeg|svg|gif|webp)$/i,
                type: "asset/resource"
            }
        ]
    },

    plugins: [
        {
            apply(compiler) {
                compiler.hooks.thisCompilation.tap(
                    "CopyHTML",
                    compilation => {
                        compilation.hooks.processAssets.tap(
                            {
                                name: "CopyHTML",
                                stage: compiler.webpack.Compilation
                                    .PROCESS_ASSETS_STAGE_ADDITIONAL
                            },
                            () => {
                                const html = fs.readFileSync(
                                    path.resolve(__dirname, "index.html")
                                );

                                compilation.emitAsset(
                                    "index.html",
                                    new compiler.webpack.sources.RawSource(html)
                                );
                            }
                        );
                    }
                );
            }
        }
    ],

    devServer: {
        port: 5174,
        host: "localhost",
        historyApiFallback: true,
        static: {
            directory: path.join(__dirname, "public")
        }
    }
};
