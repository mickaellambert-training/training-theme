# frozen_string_literal: true

Gem::Specification.new do |spec|
  spec.name          = "training-theme"
  spec.version       = "1.0.0"
  spec.authors       = ["Mickaël Lambert"]
  spec.email         = ["mickael.lambert2@gmail.com"]

  spec.summary       = "Jekyll theme for my workshops and chapters."
  spec.homepage      = "https://github.com/mickaellambert-training/training-theme"
  spec.license       = "MIT"

  spec.files         = `git ls-files -z`.split("\x0").select { |f| f.match(%r!^(assets|_data|_layouts|_includes|_sass|LICENSE|README|_config\.yml)!i) }

  spec.add_runtime_dependency "jekyll", "~> 4.3"
  spec.add_runtime_dependency "jekyll-readme-index", '~> 0.3.0'
end
