#!/bin/sh
# Oda atölyesini derler. Xcode gerekmez; Komut Satırı Araçları yeter.
cd "$(dirname "$0")" && swiftc -Ounchecked -swift-version 5 *.swift -o oda
