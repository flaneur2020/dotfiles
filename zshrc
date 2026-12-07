
#### FIG ENV VARIABLES ####
# Please make sure this block is at the start of this file.
[ -s ~/.fig/shell/pre.sh ] && source ~/.fig/shell/pre.sh
#### END FIG ENV VARIABLES ####
# If you come from bash you might have to change your $PATH.
# export PATH=$HOME/bin:/usr/local/bin:$PATH

# sh -c "$(curl -fsSL https://raw.github.com/ohmyzsh/ohmyzsh/master/tools/install.sh)"
export ZSH="$HOME/.oh-my-zsh"

DISABLE_AUTO_UPDATE=true

# Set name of the theme to load --- if set to "random", it will
# load a random theme each time oh-my-zsh is loaded, in which case,
# to know which specific one was loaded, run: echo $RANDOM_THEME
# See https://github.com/ohmyzsh/ohmyzsh/wiki/Themes
ZSH_THEME="risto"

# Which plugins would you like to load?
# Standard plugins can be found in ~/.oh-my-zsh/plugins/*
# Custom plugins may be added to ~/.oh-my-zsh/custom/plugins/
# Example format: plugins=(rails git textmate ruby lighthouse)
# Add wisely, as too many plugins slow down shell startup.
plugins=(git golang gnu-utils zsh-z)

source $ZSH/oh-my-zsh.sh

# make tab more bash-like: https://serverfault.com/questions/109207/how-do-i-make-zsh-completion-act-more-like-bash-completion
setopt noautomenu
setopt nomenucomplete

# Include my custom scripts
[[ -s $HOME/.zshrc.d/env.sh ]] && source $HOME/.zshrc.d/env.sh
[[ -s $HOME/.zshrc.d/aliases.sh ]] && source $HOME/.zshrc.d/aliases.sh
[[ -s $HOME/.zshrc.d/local.sh ]] && source $HOME/.zshrc.d/local.sh
[[ -s $HOME/.bash_profile.local ]] && source $HOME/.bash_profile.local

# Include init script from tools
# eval "$(starship init zsh)"
[[ -f $HOME/.fzf.zsh ]] && source $HOME/.fzf.zsh
[[ -s $HOME/.cargo/env ]] && source $HOME/.cargo/env
[[ -s $HOME/.local/bin/env ]] && source $HOME/.local/bin/env
export PATH="/opt/homebrew/opt/llvm/bin:$PATH"
export LDFLAGS="-L/opt/homebrew/opt/llvm/lib"
export CPPFLAGS="-I/opt/homebrew/opt/llvm/include"
export LIBCLANG_PATH="/opt/homebrew/opt/llvm/lib"


# Added by Antigravity CLI installer
export PATH="/home/yazhou/.local/bin:$PATH"
