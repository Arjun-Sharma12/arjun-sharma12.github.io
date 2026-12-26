# ccmods

These are some mods for Cookie Clicker that I made.

## callTrackerHelper
A tool to see different insuppressible calls such as news ticker, stock market tick, jpl, etc.

## rebinder
A tool to rebind keys to inputs, including clicking and screen reader enter.
In console, use `Game.mods['RebindMod'].setRebind(keycode, input);`, where binding it to its normal function is 0, clicking is 1, enter is 13, and letters are its capital utf-8 value.

## cmumStockMarket
A tool to manipulate and predict the stock market.
In the console, enter `findBestMarket([Game.seed], 382, 29, 3)`, or a higher depth if you're willing to use more difficult execution. It will tell you `[seed, clone, call]` for how to RNG manip it, and also a list of Ys and Ns telling you whether to buy each stock. It is split into groups of 3 characters so it is easy to track. Additionally, the last argument means the lookahead amount of ticks, and it will calculate the following n ticks, and give you a list of toBuys and rng manipulation circumstances to get. For a non-1 lookahead, only calculate every n ticks.