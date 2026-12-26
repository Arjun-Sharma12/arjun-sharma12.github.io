simulateMarket=function(randsList, calls) {
    randsList ??= [];
    calls ??= randsList.map((_, i) => i);

    if (!Array.isArray(randsList[0])) randsList = [randsList];
    if (!Array.isArray(calls)) calls = [calls];
    if (randsList.length != calls.length) throw new Error("randsList and calls must contain one entry per tick");
    if (randsList.length == 0) throw new Error("at least one tick is required");

    var tickCount = randsList.length;
    var market = Game.Objects["Bank"].minigame;
    var dragonBoost=Game.auraMult('Supreme Intellect');
    var curCalls = calls.slice();
    var globD = new Array(tickCount).fill(0);
    var globP = new Array(tickCount).fill(0);

    for (var tick=0; tick<tickCount; tick++) {
        var rands = randsList[tick];
        var call = curCalls[tick]++;
        globP[tick] = rands[call++];
        if (rands[call++]<0.1+0.1*dragonBoost) globD[tick]=(rands[call++]-0.5)*2;
        curCalls[tick] = call;
    }

    var profit = 0;
    var absdelta = 0;
    var toBuyTicks = new Array(tickCount).fill("");

    for (var i=0;i<market.goodsById.length;i++) {
        var me=market.goodsById[i];
        var d=me.d;
        var val=me.val;
        var mode=me.mode;
        var dur=me.dur;

        for (var tick=0; tick<tickCount; tick++) {
            var rands = randsList[tick];
            var curCall = curCalls[tick];
            var previousVal = val;

            d*=0.97+0.01*dragonBoost;

            if (mode==0) {d*=0.95;d+=0.05*(rands[curCall++]-0.5);}
            else if (mode==1) {d*=0.99;d+=0.05*(rands[curCall++]-0.1);}
            else if (mode==2) {d*=0.99;d-=0.05*(rands[curCall++]-0.1);}
            else if (mode==3) {d+=0.15*(rands[curCall++]-0.1);val+=rands[curCall++]*5;}
            else if (mode==4) {d-=0.15*(rands[curCall++]-0.1);val-=rands[curCall++]*5;}
            else if (mode==5) d+=0.3*(rands[curCall++]-0.5);

            val+=(market.getRestingVal(me.id)-val)*0.01;

            if (globD[tick]!=0 && rands[curCall++]<globP[tick]) {
                val-=(1+d*Math.pow(rands[curCall++],3)*7)*globD[tick];
                val-=globD[tick]*(1+Math.pow(rands[curCall++],3)*7);
                d+=globD[tick]*(1+rands[curCall++]*4);
                dur=0;
            }

            val+=Math.pow((rands[curCall++]-0.5)*2,11)*3;
            d+=0.1*(rands[curCall++]-0.5);
            if (rands[curCall++]<0.15) val+=(rands[curCall++]-0.5)*3;
            if (rands[curCall++]<0.03) val+=(rands[curCall++]-0.5)*(10+10*dragonBoost);
            if (rands[curCall++]<0.1) d+=(rands[curCall++]-0.5)*(0.3+0.2*dragonBoost);
            if (mode==5) {
                if (rands[curCall++]<0.5) val+=(rands[curCall++]-0.5)*10;
                if (rands[curCall++]<0.2) d=(rands[curCall++]-0.5)*(2+6*dragonBoost);
            }
            if (mode==3 && rands[curCall++]<0.3) {d+=(rands[curCall++]-0.5)*0.1;val+=(rands[curCall++]-0.7)*10;}
            if (mode==3 && rands[curCall++]<0.03) mode=4;
            if (mode==4 && rands[curCall++]<0.3) {d+=(rands[curCall++]-0.5)*0.1;val+=(rands[curCall++]-0.3)*10;}

            if (val>(100+(Game.Objects['Bank'].level-1)*3) && d>0) d*=0.9;

            val+=d;
            if (val<5) val+=(5-val)*0.5;
            if (val<5 && d<0) d*=0.95;
            val=Math.max(val,1);

            dur--;
            if (dur<=0) {
                dur=Math.floor(10+rands[curCall++]*(690-200*dragonBoost));
                if (rands[curCall++]<dragonBoost && rands[curCall++]<0.5) mode=5;
                else if (rands[curCall++]<0.7 && (mode==3 || mode==4)) mode=5;
                else mode=[0,1,1,2,2,3,4,5][Math.floor(rands[curCall++]*8)];
            }

            curCalls[tick] = curCall;
            if (val > previousVal) {
                profit += val - previousVal;
                toBuyTicks[tick] += "Y";
            } else {
                toBuyTicks[tick] += "N";
            }
            absdelta += Math.abs(val - previousVal);
        }
    }

    var groupedToBuy = toBuyTicks.map(toBuy => toBuy.match(/.{1,3}/g));
    return [profit, absdelta, groupedToBuy];
}


findBestMarket=(seedList, depth, cloneCount, tickCount=2)=>{
    let bestDelta = -Infinity;
    let bestResult = null;
    (seedList ??= [Game.seed]), (depth ??= 1000), (cloneCount ??= 43);
    if (tickCount < 1) throw new Error("tickCount must be at least 1");

    for (var t of seedList) {
        let allRands = [];
        for (let a = 0; a < cloneCount; a++) {
            qvq.seedrandom(t + " clone " + a);
            for (let i = 0; i < 5; i++) qvq.random();
            let rands = [];
            for (let i = 0; i < depth; i++) rands.push(qvq.random());
            allRands.push(rands);
        }

        let maxCall = depth - 381;
        if (maxCall <= 0) continue;

        function search(combo, searchTick) {
            if (searchTick == tickCount) {
                let result = simulateMarket(combo.rands, combo.calls);
                if (result[1] > bestDelta) {
                    bestDelta = result[1];
                    bestResult = [result, t, ...combo.clones, ...combo.metadata];
                }
                return;
            }

            for (let clone=0; clone<cloneCount; clone++) {
                for (let call=0; call<maxCall; call++) {
                    combo.rands.push(allRands[clone]);
                    combo.calls.push(call);
                    combo.clones.push(clone);
                    combo.metadata.push(call + 5);
                    search(combo, searchTick + 1);
                    combo.metadata.pop();
                    combo.clones.pop();
                    combo.calls.pop();
                    combo.rands.pop();
                }
            }
        }

        search({rands: [], calls: [], clones: [], metadata: []}, 0);
    }

    if (bestResult == null) {
        console.log("No combinations fit within the random depth");
        return;
    }
    console.log("Best profit:", bestResult[0][0]);
    console.log("Best delta:", bestDelta);
    console.log(bestResult);
    console.log("Best toBuy:", bestResult[0][2]);
}