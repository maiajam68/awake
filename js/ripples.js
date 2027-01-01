/* AWAKE · Ripples space and app shell logic */
{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RM=matchMedia('(prefers-reduced-motion: reduce)');
const SECS={"I": "Our original Ripples", "II": "Understanding the mind", "III": "The art of letting life unfold", "IV": "Being human, together", "V": "The wonder of being alive"};
const RIP=[{"id": "r1", "n": 1, "title": "And Life Was Happening", "theme": "Presence", "sec": "I", "lines": ["We spend so much of our time|thinking about what's next.", "Even when we're doing something we enjoy,|our minds are often somewhere else.", "What's interesting is|that the future we're always looking forward to,|eventually becomes another ordinary day.", "And perhaps these ordinary moments|aren't the spaces between the important ones.", "They are life itself."], "memo": "Ordinary moments are life itself."}, {"id": "r2", "n": 2, "title": "The Sky Behind the Clouds", "theme": "Awareness beyond thought", "sec": "I", "lines": ["It's interesting how a single thought|can change the way the whole world feels.", "The same room, the same people,|the same day,|yet everything seems different.", "And then another thought comes along,|and the world changes again.", "Perhaps we don't need|to take every thought quite so seriously."], "memo": "Not everything the mind says needs to be believed."}, {"id": "r3", "n": 3, "title": "For the Joy of It", "theme": "Non-striving · Life as play", "sec": "I", "lines": ["When we listen to music,|we're not waiting for it to finish.", "When we dance,|we're not trying to arrive at a particular place.", "Yet somehow, we approach life|as though its meaning lies somewhere at the end.", "What if the point of some things|is simply the experience of doing them?"], "memo": "Not everything needs to lead somewhere."}, {"id": "r4", "n": 4, "title": "A Little Less Certain", "theme": "Living with uncertainty", "sec": "I", "lines": ["Think of the people|who became important in your life.", "The unexpected conversations,|the places you didn't plan to visit,|the decisions|that took you somewhere entirely different.", "So much of what makes life meaningful|wasn't part of the original plan.", "Perhaps uncertainty has given us more|than we realize."], "memo": "Leave a little room for the unexpected."}, {"id": "r5", "n": 5, "title": "Already Part of It", "theme": "Interconnectedness · Non-duality", "sec": "I", "lines": ["We talk about going out into nature,|as though nature is somewhere outside of us.", "Yet the air in our lungs was moving|through the trees.", "The warmth we feel comes from a star.", "The water we drink has travelled|through rivers,|clouds and oceans.", "We've always been part of the very thing|we go looking for."], "memo": "You belong to the world you admire."}, {"id": "r6", "n": 6, "title": "As Things Change", "theme": "Impermanence · Letting go", "sec": "I", "lines": ["Part of what we love|about a sunset is the way it changes.", "One color becomes another,|and before long, the sky is dark.", "We don't expect a sunset to stay.", "Yet when something beautiful happens|in our own lives,|it's so natural to wish it would last.", "Perhaps we can love something|without asking it to remain the same."], "memo": "Something doesn't have to last forever to be beautiful."}, {"id": "r7", "n": 7, "title": "In the Meantime", "theme": "Self-acceptance · The endless pursuit of becoming", "sec": "I", "lines": ["There's always another version of ourselves|we're trying to become.", "A little wiser, more successful,|more confident, more at peace.", "And there's nothing wrong with growing.", "But while we're becoming someone else,|there's a person here, right now, experiencing this life.", "That person is worth getting to know, too."], "memo": "You don't have to become someone else to begin living."}, {"id": "r8", "n": 8, "title": "Seeing Again", "theme": "Seeing freshly · Inspired by Krishnamurti", "sec": "I", "lines": ["Sometimes we know a person for so long|that we begin|to assume we know everything about them.", "We do the same with familiar places,|familiar routines, even ourselves.", "But the tree outside the window|is not quite the same tree it was yesterday.", "And neither are we."], "memo": "Even the familiar is new today."}, {"id": "r9", "n": 9, "title": "In Its Own Time", "theme": "Patience · Inspired by Lao Tzu", "sec": "I", "lines": ["When we plant something,|we understand that it needs time.", "We give it water, light and space.", "We rarely expect|to see a flower the following morning.", "Yet with ourselves,|we often become impatient|when change isn't immediately visible.", "Perhaps some kinds of growth are happening|long before we can see them."], "memo": "Growth has its own rhythm."}, {"id": "r10", "n": 10, "title": "So Much to Notice", "theme": "Noticing · Inspired by Mary Oliver", "sec": "I", "lines": ["A bird singing somewhere outside.", "The way the afternoon light|falls across the floor.", "The smell of the earth after rain.", "None of these things need to happen for our benefit,|and yet we get to experience them.", "There is something wonderful about that."], "memo": "There is so much here already."}, {"id": "r11", "n": 11, "title": "Having and Being", "theme": "Having and being · Inspired by Erich Fromm", "sec": "I", "lines": ["We can own a beautiful book|without ever getting lost in its pages.", "We can visit a wonderful place|without really noticing it.", "We can fill our homes with things|we once thought would make us happy.", "Having something|and experiencing it are quite different.", "Perhaps the richness of life|is not always something we can count."], "memo": "A rich life is a deeply experienced life."}, {"id": "r12", "n": 12, "title": "Whose Dream Is It?", "theme": "Questioning · Inspired by Anthony de Mello", "sec": "I", "lines": ["From an early age,|we learn what a successful life is supposed|to look like.", "What to achieve, what to own,|what kind of person to become.", "And sometimes we follow that picture for|so long that we forget where it came from.", "It's worth wondering which parts of|that dream are truly ours."], "memo": "What does a good life mean to you?"}, {"id": "r13", "n": 13, "title": "A Story About Tomorrow", "theme": "Understanding the mind", "sec": "II", "lines": ["Sometimes we have an entire conversation|in our heads|before we've even met the other person.", "We imagine what they'll say,|how we'll respond and what might go wrong.", "By the time the actual conversation happens,|we've already lived|through several versions of it.", "None of which were real."], "memo": "Tomorrow is not happening yet."}, {"id": "r14", "n": 14, "title": "The Space Before the Reply", "theme": "Understanding the mind", "sec": "II", "lines": ["Someone says something that bothers us.", "Almost immediately,|there's an answer forming in our minds.", "But sometimes,|when we give ourselves another moment,|something unexpected happens.", "We hear what they actually said,|rather than what we thought they meant.", "And the conversation becomes a different one."], "memo": "There is room between hearing and responding."}, {"id": "r15", "n": 15, "title": "More Than a Name", "theme": "Understanding the mind", "sec": "II", "lines": ["We describe ourselves in so many ways.", "Quiet. Ambitious. Sensitive.|Creative. Impatient.", "These words help us explain who we are,|but sometimes they become limits on|who we allow ourselves to be.", "A person is always a little more complicated,|and a little more interesting,|than their description."], "memo": "You are more than your description of yourself."}, {"id": "r16", "n": 16, "title": "The Things We Assume", "theme": "Understanding the mind", "sec": "II", "lines": ["Two people can walk away from the same conversation|with entirely different impressions|of what happened.", "Each carries their own memories,|expectations and fears into the encounter.", "It's humbling|to realize how much of what seems obvious|to us might look completely different|to someone else."], "memo": "There is more than one way to see this."}, {"id": "r17", "n": 17, "title": "The Sound of Silence", "theme": "Understanding the mind", "sec": "II", "lines": ["It's surprising how quickly we reach|for something when nothing is happening.", "A phone, a song, another conversation.", "Even a few moments of waiting|can feel uncomfortable.", "But when we leave a little space unfilled,|we sometimes discover|that silence isn't quite|as empty as we imagined."], "memo": "Not every quiet moment needs to be filled."}, {"id": "r18", "n": 18, "title": "Without a Verdict", "theme": "Understanding the mind", "sec": "II", "lines": ["Some days we feel energetic and connected.", "Other days,|everything seems a little more difficult.", "And then we begin to judge ourselves|for having the kind of day we're having.", "Perhaps the feeling itself is enough|to experience,|without turning it|into an opinion about who we are."], "memo": "A difficult day is not a verdict on your life."}, {"id": "r19", "n": 19, "title": "The Mind's Window", "theme": "Understanding the mind", "sec": "II", "lines": ["We look through a window every day.", "After a while, we barely notice|that we're looking through glass.", "Our beliefs can be a little like that.", "We become so accustomed to seeing the world|through them that we forget they're there."], "memo": "Notice the window you are looking through."}, {"id": "r20", "n": 20, "title": "The Freedom to Wonder", "theme": "Understanding the mind", "sec": "II", "lines": ["There was a time|when almost everything was new.", "Rain, shadows,|the moon following us|through the car window.", "As we grew older, we learned the names|and explanations for these things.", "But knowing how something works|doesn't make it any less wonderful."], "memo": "Knowing something doesn't have to end the wonder."}, {"id": "r21", "n": 21, "title": "An Unfinished Thought", "theme": "Understanding the mind", "sec": "II", "lines": ["We like to arrive at conclusions.", "To decide what something means,|whether a person is right,|or what we should believe.", "But there are questions that become more interesting|the longer we live with them.", "Sometimes understanding grows|because we haven't rushed|to settle everything."], "memo": "Some questions deserve to remain open."}, {"id": "r22", "n": 22, "title": "The Quiet Observer", "theme": "Understanding the mind", "sec": "II", "lines": ["A thought appears.", "Perhaps a memory,|a worry or a completely unexpected idea.", "For a moment, it occupies our attention.|Then another one arrives.", "Isn't it curious how much happens in the mind|without our consciously deciding|what comes next?", "There is an entire world|to discover within this simple observation."], "memo": "Thoughts can be noticed as well as followed."}, {"id": "r23", "n": 23, "title": "Muddy Water", "theme": "The art of letting life unfold", "sec": "III", "lines": ["When the water in a pond becomes muddy,|stirring it doesn't make it clearer.", "Sometimes the best thing we can do|is leave it alone for a while.", "Our minds can be a little like that.", "Not every moment of confusion|needs another hour of thinking.", "Sometimes clarity arrives|when we give it space."], "memo": "Clarity sometimes needs space, not effort."}, {"id": "r24", "n": 24, "title": "Moving With the Wind", "theme": "The art of letting life unfold", "sec": "III", "lines": ["A rigid branch may break in a strong wind.", "A softer one bends and returns.", "We often associate strength|with standing firm,|but there are moments|when flexibility requires just|as much courage.", "Changing direction doesn't necessarily mean|we've lost our way."], "memo": "There is strength in being flexible."}, {"id": "r25", "n": 25, "title": "The Beautifully Useless", "theme": "The art of letting life unfold", "sec": "III", "lines": ["A tree doesn't need to provide shade|to deserve to exist.", "A bird doesn't need an audience to sing.", "And perhaps we don't always need|to justify our own existence|through what we accomplish.", "There is something wonderfully freeing|about enjoying a day|without having anything to show for it."], "memo": "Not everything beautiful needs to be useful."}, {"id": "r26", "n": 26, "title": "Enough for Now", "theme": "The art of letting life unfold", "sec": "III", "lines": ["Have you noticed how quickly|something we once wanted|becomes something we take for granted?", "The home, the job,|the little comforts we used|to imagine having.", "Our attention moves|so easily toward the next thing.", "And sometimes we forget|to enjoy what has already arrived."], "memo": "Some of what you wished for is already here."}, {"id": "r27", "n": 27, "title": "The Way Around", "theme": "The art of letting life unfold", "sec": "III", "lines": ["A stream meets a stone and flows around it.", "It doesn't stop being a stream|because its path has changed.", "We sometimes become so attached|to one particular way of reaching somewhere|that we overlook other possibilities.", "There may be more than one way forward."], "memo": "A different path is still a path."}, {"id": "r28", "n": 28, "title": "An Unfinished Life", "theme": "The art of letting life unfold", "sec": "III", "lines": ["We sometimes imagine a day|when everything will finally be in order.", "The work will be done.|The decisions will be made.|All the loose ends will be tied.", "But life seems to keep opening new chapters.", "Perhaps being unfinished|is not something we need to overcome.", "Perhaps it's simply part of being alive."], "memo": "Life can be meaningful while it is still unfinished."}, {"id": "r29", "n": 29, "title": "A Different Kind of Rest", "theme": "The art of letting life unfold", "sec": "III", "lines": ["Sometimes we sit down to rest,|but spend the entire time thinking|about what we should be doing.", "Our bodies have stopped,|but the demand to be useful continues.", "It's interesting how difficult doing nothing|can become when we've learned|to measure our days by what we achieve."], "memo": "Rest doesn't need to earn its place."}, {"id": "r30", "n": 30, "title": "What Is in Your Hands", "theme": "The art of letting life unfold", "sec": "III", "lines": ["Some things are ours to influence.", "Other things belong to circumstances,|chance, or the decisions of other people.", "Much of our energy can disappear|into wishing those things were different.", "Recognizing the difference|doesn't mean we stop caring.", "It means we can care|without carrying everything."], "memo": "Care deeply, without trying to control everything."}, {"id": "r31", "n": 31, "title": "A Day Without a Score", "theme": "The art of letting life unfold", "sec": "III", "lines": ["Imagine looking back on a day|without asking how productive it was.", "Perhaps there was a good conversation,|a delicious meal, a moment of laughter.", "Perhaps you helped someone|or noticed something beautiful.", "None of these things need to appear|on a list of accomplishments|for the day to have mattered."], "memo": "There are many ways for a day to be worthwhile."}, {"id": "r32", "n": 32, "title": "When the Seasons Turn", "theme": "The art of letting life unfold", "sec": "III", "lines": ["A tree looks different in every season.", "There are months of flowering,|months of abundance|and months when its branches are bare.", "We don't usually look at a winter tree|and think it has failed.", "Perhaps our own changing seasons|deserve a little of that same understanding."], "memo": "Not every season is a season of blooming."}, {"id": "r33", "n": 33, "title": "Room for Both", "theme": "Being human, together", "sec": "IV", "lines": ["There are moments when we're happy|and sad at the same time.", "A child growing older.|Leaving a place we love.|Remembering someone who is no longer here.", "Perhaps these feelings|aren't contradicting each other.", "Perhaps they are different expressions|of how deeply something matters to us."], "memo": "Joy and sadness can belong to the same moment."}, {"id": "r34", "n": 34, "title": "A Little Space to Be", "theme": "Being human, together", "sec": "IV", "lines": ["When we care about someone,|it's natural to want them to be happy.", "Sometimes, without noticing,|we begin to decide|what their happiness should look like.", "But loving someone also means discovering|who they are,|rather than shaping them|into someone we understand."], "memo": "Love leaves room for another person to be."}, {"id": "r35", "n": 35, "title": "The Gift of Attention", "theme": "Being human, together", "sec": "IV", "lines": ["Think of a time|when someone really listened to you.", "They weren't looking at their phone|or preparing their next answer.", "For a little while, you had their attention.", "It's such a simple thing,|yet it can make us feel remarkably understood.", "Perhaps attention is one of the quietest|forms of kindness."], "memo": "Being present is a way of caring."}, {"id": "r36", "n": 36, "title": "Everyone Is Becoming", "theme": "Being human, together", "sec": "IV", "lines": ["We meet people at particular moments|in their lives.", "Sometimes on their best days,|sometimes on their worst.", "And from those brief encounters,|we form lasting impressions.", "But everyone has chapters we haven't read,|experiences we know nothing about,|and possibilities we haven't seen."], "memo": "A person is more than the moment in which you meet them."}, {"id": "r37", "n": 37, "title": "A Place Within", "theme": "Being human, together", "sec": "IV", "lines": ["Being alone can feel very different|from feeling lonely.", "Sometimes solitude gives us the space|to hear our own thoughts,|rediscover our interests|and notice how we actually feel.", "There is a kind of companionship|we can develop with ourselves.", "And it can change the way we meet the world."], "memo": "There is something worth discovering in your own company."}, {"id": "r38", "n": 38, "title": "Letting Someone Change", "theme": "Being human, together", "sec": "IV", "lines": ["Sometimes we keep remembering a person|as they used to be.", "The mistakes they made,|the things they said,|the person we first knew.", "But we are all changing,|often in ways|that aren't immediately visible.", "We can remember what happened|without assuming|that nothing new is possible."], "memo": "Leave room for people to surprise you."}, {"id": "r39", "n": 39, "title": "The Invisible Hands", "theme": "Being human, together", "sec": "IV", "lines": ["Consider a simple meal.", "Someone grew the food.|Someone carried it. Someone prepared it.", "There was soil, sunlight, rain|and the work of people we may never meet.", "An ordinary moment can contain|an extraordinary number of connections.", "We're supported by far more of the world|than we usually notice."], "memo": "No ordinary moment exists entirely on its own."}, {"id": "r40", "n": 40, "title": "When Happiness Visits", "theme": "Being human, together", "sec": "IV", "lines": ["Sometimes a little happiness appears|in the middle of a difficult time.", "A joke, a warm cup of tea,|a moment of sunlight.", "We might feel that we shouldn't enjoy it|while something else is wrong.", "But a difficult life chapter|can still contain beautiful moments.", "One doesn't have to cancel the other."], "memo": "Even difficult days can hold moments of joy."}, {"id": "r41", "n": 41, "title": "A Kindness Without Witnesses", "theme": "Being human, together", "sec": "IV", "lines": ["Someone holds a door open.", "Someone moves a little closer|to make room for another person.", "Someone takes a moment to help a stranger.", "Most of these things will never be remembered|as important events.", "Yet so much of the warmth we experience|in the world is made of these small,|almost invisible gestures."], "memo": "Small kindnesses quietly shape the world."}, {"id": "r42", "n": 42, "title": "Being Human", "theme": "Being human, together", "sec": "IV", "lines": ["We can understand something deeply|and still forget it the following morning.", "We can know that life is precious|and still become impatient in traffic.", "Perhaps wisdom isn't a state we arrive at once|and remain in forever.", "Perhaps it's something we keep rediscovering|in the middle of being human."], "memo": "Understanding life and learning to live it take time."}, {"id": "r43", "n": 43, "title": "A World Within a Leaf", "theme": "The wonder of being alive", "sec": "V", "lines": ["A leaf seems like such an ordinary thing.", "Yet it grows from soil,|reaches toward sunlight|and quietly participates|in the life around it.", "There is an entire process unfolding|in something we might walk past|a thousand times.", "The world becomes remarkably interesting|when we look a little closer."], "memo": "There is more to ordinary things than we usually see."}, {"id": "r44", "n": 44, "title": "An Impossible Ordinary Day", "theme": "The wonder of being alive", "sec": "V", "lines": ["We wake up in the morning,|make breakfast and go about our lives.", "And somewhere beneath all these familiar activities,|a heart is beating, a planet is turning,|and light from a distant star|is reaching our skin.", "Being alive is such an extraordinary thing|to have grown accustomed to."], "memo": "How extraordinary it is to be here at all."}, {"id": "r45", "n": 45, "title": "Before the Words", "theme": "The wonder of being alive", "sec": "V", "lines": ["There is a difference between knowing the word rain|and feeling rain on your skin.", "Between knowing what a rose is|and actually smelling one.", "Words are wonderful things,|but they can only take us so far.", "Some things can only be understood|through the experience of being here."], "memo": "Life is more than our descriptions of it."}, {"id": "r46", "n": 46, "title": "The Things That Don't Ask", "theme": "The wonder of being alive", "sec": "V", "lines": ["The morning light doesn't ask us|to notice it.", "A bird doesn't wait for us to listen|before it begins to sing.", "The world is full of little beautiful things|that make no demands on our attention.", "And perhaps that's why they're|so easy to miss."], "memo": "Not everything worth noticing asks for your attention."}, {"id": "r47", "n": 47, "title": "The River Is Never Still", "theme": "The wonder of being alive", "sec": "V", "lines": ["We return to a favorite place|and find that something has changed.", "Perhaps the trees have grown,|a building has disappeared,|or the light feels different.", "But we have changed, too.", "Every encounter|with the world is a little new,|even when it feels like a return."], "memo": "There is no exact return to yesterday."}, {"id": "r48", "n": 48, "title": "A Little Smaller, a Little Larger", "theme": "The wonder of being alive", "sec": "V", "lines": ["Looking at the night sky,|we can feel very small.", "And yet, the matter that makes up our bodies|has its own ancient cosmic history.", "We are not simply spectators looking out|at the universe.", "In a very real sense,|we are a small part of the universe|experiencing itself."], "memo": "You are part of something unimaginably vast."}, {"id": "r49", "n": 49, "title": "Just This Once", "theme": "The wonder of being alive", "sec": "V", "lines": ["We don't always know|which moments we'll remember.", "A walk with someone we love.|An afternoon at home.|An ordinary conversation.", "At the time,|they might seem like any other day.", "Only much later do we realize how precious|some of those unremarkable moments were."], "memo": "Today will never happen in quite this way again."}, {"id": "r50", "n": 50, "title": "Awake", "theme": "The wonder of being alive", "sec": "V", "lines": ["Perhaps waking up isn't|about discovering some great secret.", "Perhaps it's noticing the life|we've been living all along.", "The people beside us, the changing sky,|the thoughts passing through our minds,|the simple feeling of being here.", "Nothing extraordinary needs to happen.", "Something extraordinary is already happening."], "memo": "Being alive is already extraordinary."}];
const TIM={"r1":{"bella":{"t":[[1.8,5.41],[7.31,12.54],[14.64,23.35],[25.75,31.21],[33.31,34.76]],"d":37}},"r2":{"bella":{"t":[[1.8,7.08],[9.18,14.86],[16.96,21.12],[23.22,27.12]],"d":29.3}},"r3":{"bella":{"t":[[1.8,5.49],[7.59,11.77],[13.87,19.1],[21.2,25.98]],"d":28.2}},"r4":{"bella":{"t":[[1.8,5.45],[7.55,16.67],[18.77,24.02],[26.12,30.24]],"d":32.4}},"r5":{"bella":{"t":[[1.8,7.35],[9.45,12.87],[14.97,17.34],[19.44,24.06],[26.16,30.09]],"d":32.3}},"r6":{"bella":{"t":[[1.8,5.85],[7.95,12.46],[14.56,16.74],[18.84,25.14],[27.24,31.77]],"d":34}},"r7":{"bella":{"t":[[1.8,6.23],[8.33,12.98],[15.08,17],[19.1,25.94],[28.04,30.56]],"d":32.8}},"r8":{"bella":{"t":[[1.8,8.82],[10.92,16.61],[18.71,23.88],[25.98,27.22]],"d":29.4}},"r9":{"bella":{"t":[[1.8,5.57],[7.67,10.19],[12.29,15.73],[17.83,23.94],[26.04,30.53]],"d":32.7}},"r10":{"bella":{"t":[[1.8,3.83],[5.93,9.3],[11.4,13.44],[15.54,21.26],[23.36,25.65]],"d":27.8}},"r11":{"bella":{"t":[[1.8,6.71],[8.81,12.92],[15.02,19.46],[21.56,25.24],[27.34,32]],"d":34.2}},"r12":{"bella":{"t":[[1.8,6.95],[9.05,13.33],[15.43,21.04],[23.14,27.15]],"d":29.3}},"r13":{"bella":{"t":[[1.8,8.34],[10.44,15.09],[17.19,23.49],[25.59,27.01]],"d":29.2}},"r14":{"bella":{"t":[[1.8,4.12],[6.22,10.33],[12.43,18.46],[20.56,24.88],[26.98,29.79]],"d":32}},"r15":{"bella":{"t":[[1.8,4.37],[6.47,10.79],[12.89,20.59],[22.69,29.34]],"d":31.5}},"r16":{"bella":{"t":[[1.8,9.06],[11.16,16.55],[18.65,26.19]],"d":28.4}},"r17":{"bella":{"t":[[1.8,6.81],[8.91,11.97],[14.07,17.8],[19.9,27.84]],"d":30}},"r18":{"bella":{"t":[[1.8,4.99],[7.09,10.55],[12.65,17.54],[19.64,26.68]],"d":28.9}},"r19":{"bella":{"t":[[1.8,3.82],[5.92,10.06],[12.16,14.21],[16.31,22.05]],"d":24.3}},"r20":{"bella":{"t":[[1.8,4.99],[7.09,11.57],[13.67,18.66],[20.76,24.84]],"d":27}},"r21":{"bella":{"t":[[1.8,4.03],[6.13,11.94],[14.04,19.31],[21.41,26.54]],"d":28.7}},"r22":{"bella":{"t":[[1.8,3],[5.1,9.82],[11.92,16.79],[18.89,25.73],[27.83,32.24]],"d":34.4}},"r23":{"bella":{"t":[[1.8,6.43],[8.53,13.1],[15.2,17.24],[19.34,24.09],[26.19,29.4]],"d":31.6}},"r24":{"bella":{"t":[[1.8,4.55],[6.65,8.93],[11.03,19.77],[21.87,26.73]],"d":28.9}},"r25":{"bella":{"t":[[1.8,5.96],[8.06,10.45],[12.55,18.78],[20.88,27.43]],"d":29.6}},"r26":{"bella":{"t":[[1.8,7.54],[9.64,14.62],[16.72,20.38],[22.48,26.72]],"d":28.9}},"r27":{"bella":{"t":[[1.8,4.82],[6.92,10.82],[12.92,21.51],[23.61,25.69]],"d":27.9}},"r28":{"bella":{"t":[[1.8,6.84],[8.94,14.8],[16.9,20.11],[22.21,26.52],[28.62,31.07]],"d":33.3}},"r29":{"bella":{"t":[[1.8,8.43],[10.53,15.1],[17.2,25.04]],"d":27.2}},"r30":{"bella":{"t":[[1.8,3.87],[5.97,12.34],[14.44,19.25],[21.35,25.07],[27.17,30.48]],"d":32.7}},"r31":{"bella":{"t":[[1.8,6.56],[8.66,14.34],[16.44,20.18],[22.28,28.33]],"d":30.5}},"r32":{"bella":{"t":[[1.8,4.23],[6.33,11.92],[14.02,17.92],[20.02,25.43]],"d":27.6}},"r33":{"bella":{"t":[[1.8,5.28],[7.38,14.23],[16.33,19.83],[21.93,26.85]],"d":29}},"r34":{"bella":{"t":[[1.8,6.06],[8.16,14.23],[16.33,24.39]],"d":26.6}},"r35":{"bella":{"t":[[1.8,5.2],[7.3,11.29],[13.39,16.1],[18.2,23.11],[25.21,29.63]],"d":31.8}},"r36":{"bella":{"t":[[1.8,5.06],[7.16,10.82],[12.92,17.13],[19.23,27.29]],"d":29.5}},"r37":{"bella":{"t":[[1.8,5.55],[7.65,16.68],[18.78,23.06],[25.16,27.67]],"d":29.9}},"r38":{"bella":{"t":[[1.8,6.26],[8.36,13.39],[15.49,20.15],[22.25,27.5]],"d":29.7}},"r39":{"bella":{"t":[[1.8,3.33],[5.43,9.62],[11.72,16.74],[18.84,23.93],[26.03,30.47]],"d":32.7}},"r40":{"bella":{"t":[[1.8,6.78],[8.88,12.59],[14.69,18.81],[20.91,25.62],[27.72,29.93]],"d":32.1}},"r41":{"bella":{"t":[[1.8,3.59],[5.69,9.82],[11.92,14.63],[16.73,21.49],[23.59,31.65]],"d":33.9}},"r42":{"bella":{"t":[[1.8,6.85],[8.95,14.09],[16.19,21.2],[23.3,28.05]],"d":30.3}},"r43":{"bella":{"t":[[1.8,4.8],[6.9,13.79],[15.89,22.3],[24.4,29.09]],"d":31.3}},"r44":{"bella":{"t":[[1.8,5.96],[8.06,18.85],[20.95,26.04]],"d":28.2}},"r45":{"bella":{"t":[[1.8,6.77],[8.87,12.9],[15,19.5],[21.6,26.26]],"d":28.5}},"r46":{"bella":{"t":[[1.8,4.83],[6.93,11.06],[13.16,18.75],[20.85,23.78]],"d":26}},"r47":{"bella":{"t":[[1.8,6.31],[8.41,14.39],[16.49,18.08],[20.18,26.07]],"d":28.3}},"r48":{"bella":{"t":[[1.8,5.16],[7.26,13.09],[15.19,18.76],[20.86,26.54]],"d":28.7}},"r49":{"bella":{"t":[[1.8,4.76],[6.86,13.01],[15.11,18.11],[20.21,26.69]],"d":28.9}},"r50":{"bella":{"t":[[1.8,5.88],[7.98,11.84],[13.94,22.23],[24.33,26.94],[29.04,32.02]],"d":34.2}}};
const isRip=id=>RIP.some(r=>r.id===id), ripBy=id=>RIP.find(r=>r.id===id)||RIP[0];
let CUR=RIP[0], PH=CUR.lines, LINES=PH.map(x=>x.replace(/\|/g,' ')), MEMO=CUR.memo, TITLE=CUR.title;
const phr=x=>x.split('|').map(t=>`<span class="ph">${esc(t)}</span>`).join('');
function todayRip(){const d=new Date(),a=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()),b=Date.UTC(2026,11,12);return RIP[((Math.round((a-b)/864e5)%RIP.length)+RIP.length)%RIP.length]}


/* ---------- storage ---------- */
const LS='awake-ripples-v1', LP='awake-prefs-v1';
const rd=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const S=Object.assign({kept:{},notes:{},pool:[],pin:null,cycle:{order:[],i:0,day:''},sent:[]},rd(LS)||{});if(!Array.isArray(S.sent))S.sent=[];
const P=Object.assign({vv:90,sound:true,music:'pad',mv:50,nv:60,season:'auto',font:'literata'},rd(LP)||{});if(!{off:1,pad:1,morning:1,evening:1}[P.music])P.music='pad';if((P.pv||0)<2){P.music='pad';P.pv=2;try{localStorage.setItem(LP,JSON.stringify(P))}catch(e){}}P.voice='bella';P.font='literata';P.music='pad';if((P.pv||0)<3){P.font='literata';P.pv=3;try{localStorage.setItem(LP,JSON.stringify(P))}catch(e){}}
let DB=null, base='', stTimer=0;
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
let dirty=false;
function saveState(){dirty=true;wr(LS,S);if(!DB)return;clearTimeout(stTimer);stTimer=setTimeout(()=>{DB.doc(base+'/state').set({kind:'state',kept:S.kept,pool:S.pool,pin:S.pin,cycle:S.cycle}).catch(()=>{})},500)}
function saveNote(id){dirty=true;wr(LS,S);if(!DB)return;const n=S.notes[id];(n?DB.doc(base+'/'+id).set(Object.assign({kind:'note',id},n)):DB.doc(base+'/'+id).delete()).catch(()=>{})}
const savePrefs=()=>wr(LP,P);

/* ---------- memo logic ---------- */
const cands=()=>{const a=[];RIP.forEach(r=>{if(S.kept[r.id]||S.pool.includes(r.id))a.push({id:r.id,text:r.memo,src:r.title,kind:'ripple'})});Object.entries(S.notes).sort((x,y)=>y[1].at-x[1].at).forEach(([id,n])=>a.push({id,text:n.text,src:ripBy(n.rid).title,rid:n.rid||'r1',kind:'note',empty:!n.text}));return a};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function todayMemo(){
  const c=cands().filter(x=>S.pool.includes(x.id)&&!x.empty); if(!c.length)return null;
  const pin=c.find(x=>x.id===S.pin); if(pin)return pin; if(c.length===1)return c[0];
  const ids=c.map(x=>x.id), t=today(); let {order,i,day}=S.cycle;
  const same=order.length===ids.length&&ids.every(x=>order.includes(x));
  if(!same){const cur=day===t?order[i]:null;order=shuffle(ids);if(cur&&order.includes(cur)){order.splice(order.indexOf(cur),1);order.unshift(cur)}i=0;day=t;S.cycle={order,i,day};saveState()}
  else if(day!==t){i++;if(i>=order.length){const last=order[order.length-1];order=shuffle(ids);if(order[0]===last)[order[0],order[1]]=[order[1],order[0]];i=0}S.cycle={order,i,day:t};saveState()}
  return c.find(x=>x.id===S.cycle.order[S.cycle.i])||c[0];
}

/* ---------- scene layout + effects ---------- */
const app=$('#app'), scene=$('#scene'), cv=$('#fx'), cx=cv.getContext('2d'), fade=$('#fade'), fadeT=$('#fadeT');
let IW=1536, IH=1024; let W=1,H=1,DPR=1;
function layout(){
  const vw=app.clientWidth, vh=app.clientHeight, port=vh>vw*1.05;
  let left,top;
  const hdr=(parseFloat(getComputedStyle(document.querySelector('header')).paddingTop)||16)+52;
  if(port){H=Math.min((vh-hdr)*.64,vw*1.1);W=H*IW/IH;left=Math.min(0,Math.max(vw-W,vw/2-W*FOCUS));top=hdr+10}
  else{const s=Math.max(vw/IW,(vh-hdr*1.2)/IH);W=IW*s;H=IH*s;left=Math.min(0,Math.max(vw-W,(vw-W)*.2));top=hdr*1.2}
  fadeT.style.top=top+'px';fadeT.style.height=Math.max(24,H*.05)+'px';
  Object.assign(scene.style,{width:W+'px',height:H+'px',left:left+'px',top:top+'px'});
  app.style.setProperty('--el',port?'0px':Math.max(0,left+W*TX[0])+'px');app.style.setProperty('--er',port?'0px':Math.max(0,vw-(left+W*TX[1]))+'px');
  fade.style.display=port?'block':'none'; fade.style.top=(top+H*.78)+'px';
  DPR=Math.min(devicePixelRatio||1,1.5); cv.width=Math.round(W*DPR); cv.height=Math.round(H*DPR); cx.setTransform(DPR,0,0,DPR,0,0);
  if(RM.matches)drawStatic();
}
const R=(a,b)=>a+Math.random()*(b-a);
const leaves=[], rests=[], rings=[];
const LC=['#e46f4c','#d65e3e','#ee9466','#e88459','#c9553a'];
const small=()=>innerWidth<600;
function spawnLeaf(x,y){leaves.push({x:x??R(.04,.58),y:y??R(.03,.3),vx:R(.008,.024),vy:R(.02,.036),sz:R(.011,.019),r:R(0,6.3),vr:R(-.8,.8),f:R(0,6.3),vf:R(.9,2),sw:R(.5,1.2),c:LC[Math.floor(Math.random()*LC.length)],land:R(.835,.875),a:0})}
function ring(x,y,big){rings.push({x,y,t:0,R:big?R(.07,.1):R(.04,.06)});if(rings.length>10)rings.shift()}
function leafPath(s){
  cx.beginPath();const n=5;
  for(let i=0;i<=n*2;i++){const ang=-Math.PI/2+i*Math.PI/n,rr=i%2?s*.42:s*(i===0||i===n*2?1:i===2||i===8?.9:.72);const px=Math.cos(ang)*rr,py=Math.sin(ang)*rr*.95;i?cx.lineTo(px,py):cx.moveTo(px,py)}
  cx.closePath();
}
function drawLeaf(p,alpha){const s=p.sz*H;cx.save();cx.translate(p.x*W,p.y*H);cx.rotate(p.r);cx.scale(Math.max(.25,Math.abs(Math.cos(p.f))),1);
  cx.globalAlpha=alpha*.88;leafPath(s);cx.fillStyle=p.c;cx.fill();
  cx.globalAlpha=alpha*.35;cx.strokeStyle='#8a3f2a';cx.lineWidth=.8;cx.beginPath();cx.moveTo(0,s*.15);cx.lineTo(0,s*1.05);cx.stroke();cx.restore()}
function drawRings(dt){cx.lineWidth=Math.max(1,H/850);for(let i=rings.length-1;i>=0;i--){const r=rings[i];r.t+=dt;for(let k=0;k<3;k++){const p=(r.t-k*.5)/4;if(p<=0||p>=1)continue;const e=1-(1-p)**3,rad=r.R*H*e,a=(1-p)**1.8*.5;cx.strokeStyle=`rgba(118,146,170,${a})`;cx.beginPath();cx.ellipse(r.x*W,r.y*H,rad,rad*.3,0,0,6.283);cx.stroke()}if(r.t>5.5)rings.splice(i,1)}}
const BOWL={x:.257,y:.79}; let STEAM=false, FOCUS=.3, TX=[.44,.99];
function drawSteam(t){
  cx.lineCap='round';
  for(let k=0;k<3;k++){const ph=k*2.1,len=.15*H,x0=(BOWL.x+(k-1)*.006)*W,y0=BOWL.y*H;let px=x0,py=y0;
    for(let j=1;j<=24;j++){const q=j/24,y=y0-q*len,x=x0+Math.sin(q*5.2-t*.9+ph)*q*.018*H+Math.sin(t*.37+ph)*q*.01*H;
      const a=Math.sin(q*Math.PI)**1.3*(.34+.1*Math.sin(t*.6+ph));cx.strokeStyle=`rgba(175,178,185,${a})`;cx.lineWidth=(1-q*.6)*H/260;cx.beginPath();cx.moveTo(px,py);cx.lineTo(x,y);cx.stroke();px=x;py=y}}
}
let last=0, acc=0, run=false;
function frame(now){
  if(!run)return; const dt=Math.min(.05,(now-(last||now))/1000); last=now; const t=now/1000;
  cx.clearRect(0,0,W,H); if(STEAM)drawSteam(t); drawRings(dt);
  for(let i=rests.length-1;i>=0;i--){const f=rests[i];f.t+=dt;const a=Math.min(1,f.t/.3)*Math.max(0,1-(f.t-7)/3);drawLeaf(f,a);if(f.t>10)rests.splice(i,1)}
  for(let i=leaves.length-1;i>=0;i--){const p=leaves[i];p.a=Math.min(1,p.a+dt*.7);p.f+=p.vf*dt;p.r+=p.vr*dt*.6;p.x+=(p.vx+Math.sin(t*p.sw+p.r)*.014)*dt*(H/W);p.y+=p.vy*dt*(.7+.3*Math.abs(Math.sin(p.f)));
    if(p.y>=p.land&&p.x>.1&&p.x<.4){leaves.splice(i,1);rests.push({x:p.x,y:p.y,sz:p.sz,r:p.r,f:0,c:p.c,t:0});continue}
    if(p.y>1.03||p.x>1.03){leaves.splice(i,1);continue} drawLeaf(p,p.a)}
  requestAnimationFrame(frame);
}
function drawStatic(){cx.clearRect(0,0,W,H);if(STEAM)drawSteam(0)}
function startFx(){if(RM.matches||run)return;run=true;last=0;requestAnimationFrame(frame)}
function stopFx(){run=false}
document.addEventListener('visibilitychange',()=>document.hidden?stopFx():startFx());
RM.addEventListener?.('change',()=>{RM.matches?(stopFx(),drawStatic()):startFx()});
/* iPadOS resizes backgrounded apps for its app-switcher snapshots: ignore those sizes, re-fit once on return */
let lastWH='';const fit=()=>{if(document.hidden)return;const k=app.clientWidth+'x'+app.clientHeight;if(k===lastWH)return;lastWH=k;layout()};
const ro=new ResizeObserver(()=>fit()); ro.observe(app);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)requestAnimationFrame(()=>requestAnimationFrame(fit))});
addEventListener('pageshow',()=>requestAnimationFrame(()=>requestAnimationFrame(fit)));

/* ---------- ambient sound (pond & breeze) ---------- */
let AC=null, amb=null;
function initAudio(){
  if(AC){AC.resume?.();return}
  try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  amb=AC.createGain(); amb.gain.value=0; amb.connect(AC.destination);
  applyLevels();
  if(P.music!=='off')setMusic(P.music);
  setNature(natFor(CUR.id));
}
function plip(v=1){if(!AC||!P.sound||!amb||AC.state!=='running'||document.hidden)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain(),f=R(620,1100);o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.9,t+.08);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.03*v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+.16);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+.2)}
const nar=$('#nar');
function rampTo(p,v,tc){const t=AC.currentTime;try{p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);p.setTargetAtTime(v,t,tc)}catch(e){p.value=v}}
function fadeStop(s){const t=AC.currentTime;try{const g=s._g.gain;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(0,t+.3);s.stop(t+.35)}catch(e){try{s.stop()}catch(x){}}}
function applyLevels(){
  nar.volume=P.sound?P.vv/100:0; nar.muted=!P.sound;
  if(!AC)return;
  const mL=P.sound&&P.music!=='off'?(P.mv/100)*.55*(nar.paused?1:.62):0;
  const nL=P.sound&&!app.classList.contains('sp-garden')?(P.nv/100)*.9*(nar.paused?1:.7):0;
  if(mGain)rampTo(mGain.gain,mL,.7);
  if(nGain)rampTo(nGain.gain,nL,.9);
  // At zero a layer really stops (a fading gain can leave it faintly audible on iOS); it starts again when raised.
  if(mL<=0){if(mSrc){fadeStop(mSrc);mSrc=null}}else if(!mSrc&&!mLoading)setMusic(P.music);
  if(nL<=0){if(nSrc){fadeStop(nSrc);nSrc=null}nKind=''}else if(!nSrc&&!nKind)setNature(natFor(CUR.id));
  
}

/* ---------- season ---------- */
const SEAS={spring:'Spring · Sakura Dawn',summer:'Summer · Moss & Stone',autumn:'Autumn · Autumn Earth',winter:'Winter · Japanese Indigo'};
const META={spring:'#FAF2EE',summer:'#F2F1E9',autumn:'#F7F0E5',winter:'#F0F1F3'};
function curSeason(){const d=new Date(),md=(d.getMonth()+1)*100+d.getDate();return md>=320&&md<621?'spring':md>=621&&md<922?'summer':md>=922&&md<1221?'autumn':'winter'}
const ART={
  r8:{img:'img/rip/r8.jpg',tx:[.3,.74],focus:.5,pt:'30vh',pb:'26vh',glow:[74.1,57.6,7],m1:[20,55],m2:[35,62]},
  r9:{img:'img/rip/r9.jpg',w:1672,h:941,tx:[.42,.98],focus:.3,pt:'9vh',pb:'54vh',glow:[73.5,34,12],m1:[45,48],m2:[60,60]},
  r10:{img:'img/rip/r10.jpg',tx:[.52,.98],focus:.45,pt:'9vh',pb:'56vh',glow:null,m1:[50,30],m2:[65,40]},
  r11:{img:'img/rip/r11.jpg',w:1672,h:941,tx:[.03,.42],focus:.62,pt:'12vh',pb:'38vh',glow:[38,22,26],m1:[5,55],m2:[15,68]},
  r12:{img:'img/rip/r12.jpg',w:1672,h:941,tx:[.36,.96],focus:.4,pt:'14vh',pb:'36vh',glow:[79.5,26,12],m1:[45,62],m2:[60,70]},
  r2:{img:'img/rip/r2.jpg',w:1672,h:941,tx:[.48,.98],focus:.3,pt:'9vh',pb:'50vh',glow:null,m1:[55,30],m2:[62,52]},
  r3:{img:'img/rip/r3.jpg',tx:[.18,.64],focus:.66,pt:'42vh',pb:'15vh',glow:[58.6,49,6],m1:[20,40],m2:[35,52]},
  r4:{img:'img/rip/r4.jpg',tx:[.55,.985],focus:.3,pt:'10vh',pb:'50vh',glow:null,m1:[60,34],m2:[70,42]},
  r5:{img:'img/rip/r5.jpg',tx:[.03,.48],focus:.7,pt:'10vh',pb:'46vh',glow:null,m1:[10,48],m2:[22,58]},
  r6:{img:'img/rip/r6.jpg',w:1672,h:941,tx:[.52,.98],focus:.35,pt:'10vh',pb:'50vh',glow:[19,27,16],m1:[50,42],m2:[60,58]},
  r7:{img:'img/rip/r7.jpg',tx:[.02,.345],focus:.74,pt:'10vh',pb:'50vh',glow:[83.3,47.5,9],m1:[8,50],m2:[20,60]},
  spring:{img:'img/scene.jpg',lant:'img/lantern.png',box:[32.23,25.2,10.42,25.78],piv:50.6,glow:[37.3,39.5,20],m1:[40,54],m2:[55,61],steam:false,focus:.3,tx:[.44,.99],pt:'90px',pb:'max(12vh,90px)',wid:'url(img/library/teahouse-lantern-blossom-bowl.jpg) 38% 36%/380% auto'},
  autumn:{img:'img/autumn/scene.jpg',lant:'img/autumn/lantern.png',box:[22.46,41.5,8.79,22.46],piv:51.1,glow:[26.9,56.2,17],m1:[36,58],m2:[52,66],steam:true,focus:.27,tx:[.4,.99],pt:'26vh',pb:'9vh',wid:'url(img/autumn/thumb.jpg) 24% 58%/420% auto'}};
/*ART50*/Object.assign(ART,(()=>{const ART0=ART;return{r13:{img:'img/art/04-misty-lake.jpg',thumb:'img/art/04-misty-lake-t.jpg',tx:[0.04, 0.5],focus:0.55,pt:'9vh',pb:'52vh',glow:[53, 38, 10],m1:[40, 82],m2:[60, 88]},
r14:{img:'img/art/10-quiet-rowboat.jpg',thumb:'img/art/10-quiet-rowboat-t.jpg',tx:[0.32, 0.78],focus:0.45,pt:'20vh',pb:'42vh',glow:null,m1:[45, 80],m2:[65, 85]},
r15:{img:'img/art/06-dandelion-seeds.jpg',thumb:'img/art/06-dandelion-seeds-t.jpg',tx:[0.52, 0.98],focus:0.3,pt:'46vh',pb:'10vh',glow:null,m1:[20, 80],m2:[45, 88]},
r16:{img:'img/art/11-rays-of-light.jpg',thumb:'img/art/11-rays-of-light-t.jpg',tx:[0.03, 0.5],focus:0.5,pt:'46vh',pb:'10vh',glow:[40, 45, 16],m1:[30, 85],m2:[60, 88]},
r17:{img:'img/art/13-misty-forest.jpg',thumb:'img/art/13-misty-forest-t.jpg',tx:[0.52, 0.98],focus:0.4,pt:'46vh',pb:'10vh',glow:null,m1:[30, 85],m2:[50, 90]},
r18:{img:'img/art/02-light-through-clouds.jpg',thumb:'img/art/02-light-through-clouds-t.jpg',tx:[0.52, 0.98],focus:0.45,pt:'9vh',pb:'52vh',glow:[45, 58, 16],m1:[30, 80],m2:[70, 82]},
r19:{img:'img/art/01-morning-window.jpg',thumb:'img/art/01-morning-window-t.jpg',tx:[0.2, 0.62],focus:0.62,pt:'10vh',pb:'50vh',glow:[55, 35, 16],m1:[45, 88],m2:[60, 90]},
r20:{img:'img/art/18-crescent-moon.jpg',thumb:'img/art/18-crescent-moon-t.jpg',tx:[0.03, 0.48],focus:0.5,pt:'24vh',pb:'30vh',glow:[49, 20, 7],m1:[30, 85],m2:[55, 90]},
r21:{img:'img/art/17-country-path.jpg',thumb:'img/art/17-country-path-t.jpg',tx:[0.03, 0.5],focus:0.55,pt:'22vh',pb:'38vh',glow:null,m1:[35, 85],m2:[50, 90]},
r22:{img:'img/art/04-misty-lake.jpg',thumb:'img/art/04-misty-lake-t.jpg',tx:[0.04, 0.5],focus:0.55,pt:'9vh',pb:'52vh',glow:[53, 38, 10],m1:[40, 82],m2:[60, 88]},
r23:{img:'img/art/16-water-lily.jpg',thumb:'img/art/16-water-lily-t.jpg',tx:[0.52, 0.98],focus:0.45,pt:'46vh',pb:'10vh',glow:null,m1:[30, 78],m2:[70, 60]},
r24:Object.assign({},ART0.r11,{thumb:'img/rip/r11-t.jpg'}),
r25:{img:'img/art/14-little-bird.jpg',thumb:'img/art/14-little-bird-t.jpg',tx:[0.55, 0.98],focus:0.45,pt:'9vh',pb:'52vh',glow:null,m1:[25, 88],m2:[45, 92]},
r26:{img:'img/art/12-tea-and-flowers.jpg',thumb:'img/art/12-tea-and-flowers-t.jpg',tx:[0.52, 0.98],focus:0.6,pt:'8vh',pb:'54vh',glow:[80, 30, 16],m1:[40, 88],m2:[60, 90]},
r27:{img:'img/art/09-river-stones.jpg',thumb:'img/art/09-river-stones-t.jpg',tx:[0.5, 0.98],focus:0.3,pt:'8vh',pb:'56vh',glow:[80, 15, 14],m1:[60, 75],m2:[80, 80]},
r28:{img:'img/art/torii-gate-lake.jpg',thumb:'img/art/torii-gate-lake-t.jpg',tx:[0.48, 0.97],focus:0.25,pt:'9vh',pb:'52vh',glow:null,m1:[30, 85],m2:[55, 88]},
r29:{img:'img/art/05-hillside-bench.jpg',thumb:'img/art/05-hillside-bench-t.jpg',tx:[0.03, 0.45],focus:0.7,pt:'36vh',pb:'22vh',glow:null,m1:[30, 85],m2:[55, 90]},
r30:{img:'img/art/07-golden-ginkgo.jpg',thumb:'img/art/07-golden-ginkgo-t.jpg',tx:[0.42, 0.96],focus:0.3,pt:'44vh',pb:'8vh',glow:null,m1:[30, 80],m2:[60, 86]},
r31:{img:'img/art/stone-lantern-sakura.jpg',thumb:'img/art/stone-lantern-sakura-t.jpg',tx:[0.34, 0.8],focus:0.7,pt:'9vh',pb:'52vh',glow:[82, 58, 6],m1:[30, 85],m2:[55, 88]},
r32:Object.assign({},ART0.r4,{thumb:'img/rip/r4-t.jpg'}),
r33:{img:'img/art/15-ocean-sunset.jpg',thumb:'img/art/15-ocean-sunset-t.jpg',tx:[0.03, 0.5],focus:0.62,pt:'9vh',pb:'52vh',glow:[66, 33, 9],m1:[55, 72],m2:[70, 80]},
r34:{img:'img/art/03-songbird.jpg',thumb:'img/art/03-songbird-t.jpg',tx:[0.6, 0.98],focus:0.62,pt:'46vh',pb:'10vh',glow:null,m1:[20, 85],m2:[40, 90]},
r35:{img:'img/art/lantern-doorway-minimal.jpg',thumb:'img/art/lantern-doorway-minimal-t.jpg',tx:[0.52, 0.96],focus:0.28,pt:'24vh',pb:'30vh',glow:[35, 36, 8],m1:[45, 85],m2:[65, 90]},
r36:Object.assign({},ART0.r6,{thumb:'img/rip/r6-t.jpg'}),
r37:Object.assign({},ART0.r8,{thumb:'img/rip/r8-t.jpg'}),
r38:Object.assign({},ART0.r12,{thumb:'img/rip/r12-t.jpg'}),
r39:Object.assign({},ART0.r9,{thumb:'img/rip/r9-t.jpg'}),
r40:Object.assign({},ART0.r7,{thumb:'img/rip/r7-t.jpg'}),
r41:{img:'img/art/17-country-path.jpg',thumb:'img/art/17-country-path-t.jpg',tx:[0.03, 0.5],focus:0.55,pt:'22vh',pb:'38vh',glow:null,m1:[35, 85],m2:[50, 90]},
r42:Object.assign({},ART0.r3,{thumb:'img/rip/r3-t.jpg'}),
r43:Object.assign({},ART0.r10,{thumb:'img/rip/r10-t.jpg'}),
r44:{img:'img/art/01-morning-window.jpg',thumb:'img/art/01-morning-window-t.jpg',tx:[0.2, 0.62],focus:0.62,pt:'10vh',pb:'50vh',glow:[55, 35, 16],m1:[45, 88],m2:[60, 90]},
r45:Object.assign({},ART0.r2,{thumb:'img/rip/r2-t.jpg'}),
r46:{img:'img/art/14-little-bird.jpg',thumb:'img/art/14-little-bird-t.jpg',tx:[0.55, 0.98],focus:0.45,pt:'9vh',pb:'52vh',glow:null,m1:[25, 88],m2:[45, 92]},
r47:{img:'img/art/09-river-stones.jpg',thumb:'img/art/09-river-stones-t.jpg',tx:[0.5, 0.98],focus:0.3,pt:'8vh',pb:'56vh',glow:[80, 15, 14],m1:[60, 75],m2:[80, 80]},
r48:{img:'img/art/08-moonlit-mountains.jpg',thumb:'img/art/08-moonlit-mountains-t.jpg',tx:[0.12, 0.62],focus:0.5,pt:'18vh',pb:'40vh',glow:[78, 17, 9],m1:[30, 88],m2:[60, 92]},
r49:{img:'img/art/12-tea-and-flowers.jpg',thumb:'img/art/12-tea-and-flowers-t.jpg',tx:[0.52, 0.98],focus:0.6,pt:'8vh',pb:'54vh',glow:[80, 30, 16],m1:[40, 88],m2:[60, 90]},
r50:{img:'img/art/02-light-through-clouds.jpg',thumb:'img/art/02-light-through-clouds-t.jpg',tx:[0.52, 0.98],focus:0.45,pt:'9vh',pb:'52vh',glow:[45, 58, 16],m1:[30, 80],m2:[70, 82]}}})());/*/ART50*/
let artKey='';
function setArt(se){const k=CUR.id==='r1'?(se==='autumn'?'autumn':'spring'):CUR.id;if(k===artKey)return;artKey=k;const A=ART[k];
  $('#art').src=A.img;tintFor(A.img);const l=$('.lant');if(A.lant){l.hidden=false;l.src=A.lant;Object.assign(l.style,{left:A.box[0]+'%',top:A.box[1]+'%',width:A.box[2]+'%',height:A.box[3]+'%',transformOrigin:A.piv+'% 0'})}else l.hidden=true;
  const g=$('.glow');g.hidden=!A.glow;if(A.glow)Object.assign(g.style,{left:A.glow[0]+'%',top:A.glow[1]+'%',width:A.glow[2]+'%'});
  Object.assign($('.m1').style,{left:A.m1[0]+'%',top:A.m1[1]+'%'});Object.assign($('.m2').style,{left:A.m2[0]+'%',top:A.m2[1]+'%'});
  STEAM=!!A.steam;FOCUS=A.focus;TX=A.tx;IW=A.w||1536;IH=A.h||1024;document.documentElement.style.setProperty('--pt',A.pt);document.documentElement.style.setProperty('--pb',A.pb);if(A.wid)document.documentElement.style.setProperty('--widbg',A.wid);if(typeof layout==='function'){layout();setTimeout(()=>{try{fitPhrases()}catch(e){}},50)}}
const TINT={};function tintFor(src){const set=c=>{scene.style.backgroundColor=c};if(TINT[src])return set(TINT[src]);
  const im=new Image();im.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=1;const x=c.getContext('2d');x.drawImage(im,0,0,1,1);const d=x.getImageData(0,0,1,1).data;TINT[src]=`rgb(${d[0]},${d[1]},${d[2]})`;if($('#art').getAttribute('src')===src)set(TINT[src])}catch(e){}};im.src=src}
function applySeason(){const se=P.season==='auto'?curSeason():P.season;document.documentElement.dataset.season=se;setArt(se);
  const m=document.querySelector('meta[name=theme-color]');if(m)m.content=META[se];
  $$('#seasonSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===P.season));
  const h=$('#seasonHint');if(h)h.textContent=(P.season==='auto'?'Following the season: ':'Showing ')+SEAS[se]+'.'}
$('#seasonSeg').onclick=e=>{const b=e.target.closest('button');if(!b)return;P.season=b.dataset.s;savePrefs();applySeason()};
applySeason();


/* ---------- ripples: switching, today, library, next ---------- */
const thumbOf=r=>r.id==='r1'?(artKey==='autumn'||document.documentElement.dataset.season==='autumn'?'img/rip/r1a-t.jpg':'img/rip/r1-t.jpg'):((ART[r.id]&&ART[r.id].thumb)||'img/rip/'+r.id+'-t.jpg');
const durOf=r=>Math.round(((TIM[r.id]||{})[P.voice]||(TIM[r.id]||{}).bella||{d:35}).d);
function setRipple(id){const r=ripBy(id);
  if(r!==CUR){pauseNar();CUR=r;try{setNature(natFor(r.id))}catch(e){}PH=r.lines;LINES=PH.map(x=>x.replace(/\|/g,' '));MEMO=r.memo;TITLE=r.title;capIdx=-2;artKey='';try{nar.removeAttribute('src');nar.load()}catch(e){}}
  $('#thought').textContent=MEMO;$('#lines').innerHTML=PH.map(l=>`<p>${phr(l)}</p>`).join('');
  setSrc();applySeason();renderToday();renderSettle();setTimeout(()=>{try{refitText()}catch(e){}},60)}
function renderToday(){const tr=todayRip(),isT=CUR.id===tr.id,d=new Date();
  $('#todayLb').textContent=isT?"Today's Ripple · "+d.toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'}):'From the collection';
  $('#rTitle').textContent=CUR.title;$('#rMeta').textContent=CUR.theme+' · about '+durOf(CUR)+' seconds';
  $('#bToday').hidden=isT;}
function renderNext(){if(GIFT){$('#nextBox').innerHTML=`<p>This Ripple was sent to you with care. AWAKE offers a new one each day.</p><div class="row nextrow"><button class="sendb" data-send="1"><svg viewBox="0 0 24 24" class="i"><path d="M4 11.5 20 4l-6.5 16-2.5-6.5z"/><path d="M11 13.5 20 4"/></svg><span>Pass it on</span></button></div><div class="links"><button class="back" data-lib="1">Explore AWAKE</button><button class="back" data-today="1">Today’s Ripple</button></div>`;return}const tr=todayRip(),isT=CUR.id===tr.id,i=RIP.indexOf(CUR),nx=RIP[(i+1)%RIP.length]===tr?RIP[(i+2)%RIP.length]:RIP[(i+1)%RIP.length];
  $('#nextBox').innerHTML=(isT?'':`<p>Up next</p>`)+
   `<div class="row nextrow"><button class="upnext" data-go="${nx.id}"><img src="${thumbOf(nx)}" alt=""><span><small>${isT?'Explore another':esc(nx.theme.split(' · ')[0])}</small><b>${esc(nx.title)}</b></span></button></div>`+
   (isT?'':'<div class="links"><button class="back" data-today="1">Back to today’s Ripple</button></div>')}
$('#nextBox').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.send){passOn(b);return}if(b.dataset.replay){playNar(0);return}GIFT=false;if(b.dataset.go){setRipple(b.dataset.go);go('sToday')}else if(b.dataset.lib){openLib()}else if(b.dataset.today){setRipple(todayRip().id);go('sToday')}});
function renderLib(){const tr=todayRip();$('#libGrid').innerHTML=RIP.map((r,i)=>(i===0||RIP[i-1].sec!==r.sec?`<h3 class="libsec">${esc(SECS[r.sec])}</h3>`:'')+`<button class="card${r===CUR?' on':''}" data-rip="${r.id}"><img src="${thumbOf(r)}" alt="" loading="lazy"><span class="cb2"><b>${esc(r.title)}</b><span class="th">${esc(r.theme)}</span><span class="mt">${r===tr?'<span class="td">Today</span>':''}<span>about ${durOf(r)} sec</span>${S.kept[r.id]?'<span>Kept</span>':''}</span></span></button>`).join('')}
function openLib(){renderLib();go('sLib');$('#sLib').scrollTop=0}
$('#libGrid').addEventListener('click',e=>{const b=e.target.closest('.card');if(!b)return;setRipple(b.dataset.rip);go('sToday')});
$('#bLib').onclick=()=>{cur==='sLib'?go('sToday'):openLib()};
0;
$('#bToday').onclick=()=>{setRipple(todayRip().id)};


/* ---------- reminders ---------- */
let remId='r1', remRep='daily';
function openRemind(id){remId=id||CUR.id;const r=ripBy(remId);$('#remSrc').textContent=r.title;$('#remTx').textContent=r.memo;
  try{const t=localStorage.getItem('awake-remtime');if(t)$('#remTime').value=t}catch(e){}
  $$('#remRep button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.r===remRep));remMode();sheet('shRemind')}
$('#remRep').onclick=e=>{const b=e.target.closest('button');if(!b)return;remRep=b.dataset.r;$$('#remRep button').forEach(x=>x.setAttribute('aria-pressed',x===b))};

if(window.claude){document.documentElement.classList.add('in-claude');const sg=$('#sendGo');if(sg)sg.lastChild.textContent='Copy message';const sc=$('#sendCopy');if(sc)sc.hidden=true}
/* deep links: #r1 … #r7 open that Ripple */
function openFromHash(){const h=location.hash.slice(1);if(isRip(h)){setRipple(h);go('sToday')}}
addEventListener('hashchange',openFromHash);


/* ---------- notifications (web push via /api/push) ---------- */
const PUSH={ok:'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&window.isSecureContext&&!document.documentElement.classList.contains('in-claude'),rems:{}};
const isIOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const isStandalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
try{PUSH.rems=JSON.parse(localStorage.getItem('awake-rems')||'{}')||{}}catch(e){}
const fmtClock=t=>{const [h,m]=(t||'08:30').split(':').map(Number);return new Date(2000,0,1,h,m).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})};
const repWords={daily:'every day',weekdays:'on weekdays',once:'once'};
const b64bytes=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return Uint8Array.from(atob(s),c=>c.charCodeAt(0))};
async function papi(path,body){const r=await fetch('/api/push/'+path,body?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}:{});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'server');return j}
async function pushSub(ask){
  if(ask&&Notification.permission!=='granted'){const perm=await Notification.requestPermission();if(perm!=='granted')throw new Error('denied')}
  const reg=await navigator.serviceWorker.ready;let s=await reg.pushManager.getSubscription();if(s||!ask)return s;
  const {key}=await papi('key');return reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64bytes(key)})}
function syncRems(list){PUSH.rems={};(list||[]).forEach(x=>PUSH.rems[x.rid]={time:x.time,rep:x.rep});try{localStorage.setItem('awake-rems',JSON.stringify(PUSH.rems))}catch(e){}remBtn();dailyUI()}
async function setReminder(rid,time,rep){const s=await pushSub(true);const tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
  const j=await papi('remind',{sub:s.toJSON(),tz,rid,time,rep});syncRems(j.reminders);return j}
async function dropReminder(rid){const s=PUSH.ok?await pushSub(false):null;if(s){const j=await papi('remove',{endpoint:s.endpoint,rid});syncRems(j.reminders)}else{delete PUSH.rems[rid];syncRems(Object.entries(PUSH.rems).map(([k,v])=>({rid:k,...v})))}}
const pushErr=e=>toast(e&&e.message==='denied'?'Notifications are off for AWAKE. You can allow them in your phone’s Settings.':'Couldn’t reach AWAKE right now. Try again in a moment.');
function remBtn(){const b=$('#aRemind');if(!b||!CUR)return;const on=!!PUSH.rems[CUR.id];b.classList.toggle('yes',on);b.querySelector('span').textContent=on?'Reminder set':'Remind me'}
function remMode(){
  const push=PUSH.ok,ex=PUSH.rems[remId];
  $('#remCtl').hidden=!push;$('#remOk').hidden=push;$('#remPush').hidden=!push;$('#remOff').hidden=!(push&&ex);
  if(push){if(ex){$('#remTime').value=ex.time;remRep=ex.rep}$$('#remRep button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.r===remRep));
    $('#remPush').textContent=ex?'Update':'Notify me';
    $('#remHint').textContent=ex?'You’ll get a quiet notification '+repWords[ex.rep]+' at '+fmtClock(ex.time)+'. Tapping it opens this Ripple.':'A quiet notification at this time. Tapping it opens this Ripple.'}
  else $('#remHint').textContent='To get a gentle reminder for this Ripple, add AWAKE to your Home Screen (tap Share, then Add to Home Screen) and open it from there.'}
$('#remPush').onclick=async()=>{const b=$('#remPush'),time=$('#remTime').value||'08:30',rep=remRep;b.disabled=true;
  try{await setReminder(remId,time,rep);try{localStorage.setItem('awake-remtime',time)}catch(e){}closeSheet();toast(rep==='once'?'You’ll get a gentle nudge at '+fmtClock(time):'A gentle nudge '+repWords[rep]+' at '+fmtClock(time))}
  catch(e){pushErr(e)}finally{b.disabled=false}};
$('#remOk').onclick=()=>closeSheet();
$('#remOff').onclick=async()=>{try{await dropReminder(remId);closeSheet();toast('Reminder turned off')}catch(e){pushErr(e)}};
const dailyMode=()=>PUSH.rems.memo?'memo':PUSH.rems.today?'today':'off'; /* kept for syncPool */
function poolItems(){return window.AWG?AWG.poolItems():[]}
let poolSig='';
async function syncPool(force){if(!PUSH.ok||dailyMode()!=='memo')return;const items=poolItems(),sig=JSON.stringify(items);if(!force&&sig===poolSig)return;
  try{const s=await pushSub(false);if(!s)return;await papi('pool',{endpoint:s.endpoint,items});poolSig=sig}catch(e){}}
let poolT=0;const _save=saveState;saveState=function(){_save.apply(this,arguments);clearTimeout(poolT);poolT=setTimeout(()=>syncPool(false),1200)};
function dailyUI(){
  const rows=$('#nRows'),hint=$('#dailyHint');if(!rows)return;
  if(!PUSH.ok){rows.hidden=true;hint.textContent=(isIOS&&!isStandalone)?'Add AWAKE to your Home Screen (Share, then Add to Home Screen) and open it from there to get gentle notifications.':'This browser can’t show notifications. Open AWAKE in Safari, Chrome or the installed app.';return}
  rows.hidden=false;
  for(const [rid,sw,tm] of [['today','#nToday','#nTodayT'],['memo','#nMemo','#nMemoT']]){const d=PUSH.rems[rid];$(sw).checked=!!d;if(d)$(tm).value=d.time;$(tm).classList.toggle("off",!d)}
  const n=poolItems().length,on=PUSH.rems.today||PUSH.rems.memo;
  hint.innerHTML=(on?'Each one arrives once a day, at its own time. ':'Two quiet notifications you can turn on separately: today’s Ripple, and something from your garden. ')+
    (PUSH.rems.memo&&!n?'Until your garden has something in it, the garden one sends today’s Ripple. ':'')+(on?'<button class="lnk" id="dailyTest">Send a test</button>':'');
  const t=$('#dailyTest');if(t)t.onclick=async()=>{try{const s=await pushSub(false);const j=await papi('test',{endpoint:s.endpoint});toast(j.ok?'Test sent. It should arrive in a few seconds.':'The test didn’t go through ('+j.status+').')}catch(e){pushErr(e)}}}
async function toggleN(rid,on,time){
  if(on){await setReminder(rid,time,'daily');if(rid==='memo')await syncPool(true)}else await dropReminder(rid)}
for(const [rid,sw,tm,name] of [['today','#nToday','#nTodayT','Today’s Ripple'],['memo','#nMemo','#nMemoT','Something from your garden']]){
  if(!$(sw))continue;
  $(sw).onchange=async e=>{const on=e.target.checked,t=$(tm).value||(rid==='today'?'08:30':'19:30');
    try{await toggleN(rid,on,t);toast(on?name+' will arrive at '+fmtClock(t):name+': off')}catch(err){pushErr(err);dailyUI()}};
  $(tm).onchange=async()=>{if(!PUSH.rems[rid])return;const t=$(tm).value||'08:30';try{await setReminder(rid,t,'daily');toast(name+' moved to '+fmtClock(t))}catch(e){pushErr(e)}}}
if(PUSH.ok){
  navigator.serviceWorker.addEventListener('message',e=>{const d=e.data||{};if(d.type!=='open')return;try{closeSheet()}catch(x){}const h=new URL(d.url).hash.slice(1);setRipple(isRip(h)?h:todayRip().id);go('sToday')});
  if(Notification.permission==='granted')pushSub(false).then(async s=>{if(!s)return syncRems([]);let j=await papi('list',{endpoint:s.endpoint});
    for(const x of j.reminders.filter(x=>x.rid!=='today'&&x.rid!=='memo'))j=await papi('remove',{endpoint:s.endpoint,rid:x.rid});
    syncRems(j.reminders);syncPool(true)}).catch(()=>{});
}
if(!PUSH.ok&&!isIOS){const b=$('#aRemind');if(b)b.hidden=true}
setTimeout(()=>{dailyUI();remBtn()},0);

/* ---------- lock-screen controls (Media Session) ---------- */
function setMedia(){if(!('mediaSession' in navigator))return;try{
  const art=new URL(thumbOf(CUR),location.href).href;
  navigator.mediaSession.metadata=new MediaMetadata({title:CUR.title,artist:'AWAKE',album:'Ripples · '+CUR.theme.split(' · ')[0],artwork:[{src:art,sizes:'480x320',type:'image/jpeg'}]});}catch(e){}}
if('mediaSession' in navigator){const ms=navigator.mediaSession,H=(a,f)=>{try{ms.setActionHandler(a,f)}catch(e){}};
  H('play',()=>{nar.play().catch(()=>{})});H('pause',()=>pauseNar());
  H('seekbackward',d=>{nar.currentTime=Math.max(0,nar.currentTime-((d&&d.seekOffset)||10));maxT=nar.currentTime;capIdx=-2});
  H('seekforward',d=>{nar.currentTime=Math.min(nar.duration||0,nar.currentTime+((d&&d.seekOffset)||10))});
  H('previoustrack',()=>{nar.currentTime=0;maxT=0;capIdx=-2});
  nar.addEventListener('play',()=>{setMedia();ms.playbackState='playing'});
  nar.addEventListener('pause',()=>{ms.playbackState='paused'});}


/* ---------- send a Ripple to someone ---------- */
let sendRid='r1';
const cssv=n=>{const d=document.createElement('i');d.style.color='var('+n+')';d.style.display='none';document.body.appendChild(d);const c=getComputedStyle(d).color;d.remove();return c};
function loadImg(src){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src})}
function wrapText(c,t,maxW){const w=t.split(' '),L=[];let l='';for(const x of w){const tt=l?l+' '+x:x;if(c.measureText(tt).width>maxW&&l){L.push(l);l=x}else l=tt}if(l)L.push(l);return L}
async function drawCard(){
  const r=ripBy(sendRid),cv=$('#card'),c=cv.getContext('2d'),W=1080,H=1350,A=ART[r.id==='r1'?(artKey==='autumn'?'autumn':'spring'):r.id]||{};
  const paper=cssv('--base')||'#F7F0E5',ink=cssv('--ink')||'#3b3b3b',acc=cssv('--moss')||'#7a6a50';
  const vf=(getComputedStyle(document.documentElement).getPropertyValue('--voice')||'Georgia').split(',')[0];
  try{await Promise.all([document.fonts.load('500 60px Lora'),document.fonts.load('italic 500 40px '+vf),document.fonts.load('400 30px Marcellus')])}catch(e){}
  c.fillStyle=paper;c.fillRect(0,0,W,H);
  const PH=800;
  try{const im=await loadImg(r.id==='r1'?'img/library/teahouse-lantern-blossom-bowl.jpg':(A.img||'img/rip/'+r.id+'.jpg'));
    const s=Math.max(W/im.width,PH/im.height),dw=im.width*s,dh=im.height*s,fx=A.focus??.4,dx=Math.min(0,Math.max(W-dw,W/2-dw*fx));c.drawImage(im,dx,0,dw,dh)}catch(e){}
  const g=c.createLinearGradient(0,PH-260,0,PH);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,paper);c.fillStyle=g;c.fillRect(0,PH-260,W,262);
  c.textAlign='center';c.fillStyle=acc;c.font='600 30px Figtree, sans-serif';c.fillText('A thought to carry',W/2,PH+40);
  c.fillStyle=ink;c.font='500 64px Lora, Georgia, serif';let y=PH+130;for(const l of wrapText(c,r.memo,900)){c.fillText(l,W/2,y);y+=78}
  const note=$('#sendNote').value.trim(),from=$('#sendFrom').value.trim();
  if(note||from){c.font='italic 500 40px '+vf+', Georgia, serif';c.fillStyle=acc;y+=18;
    for(const l of wrapText(c,note?'“'+note+'”':'',880)){c.fillText(l,W/2,y);y+=52}
    if(from){c.font='500 30px Figtree, sans-serif';c.fillText('from '+from,W/2,y+(note?0:10));}}
  try{const en=await loadImg('img/enso.png');c.globalAlpha=.85;c.drawImage(en,W/2-118,H-102,44,44);c.globalAlpha=1}catch(e){}
  c.fillStyle=ink;c.font='400 30px Marcellus, serif';c.textAlign='left';if('letterSpacing' in c)c.letterSpacing='8px';c.fillText('AWAKE',W/2-62,H-69);if('letterSpacing' in c)c.letterSpacing='0px';
  c.textAlign='center';c.font='500 24px Figtree, sans-serif';c.fillStyle=cssv('--tx2')||'#777';c.fillText(r.title,W/2,H-20);
  try{$('#cardImg').src=cv.toDataURL('image/jpeg',.88)}catch(e){}
}
function giftURL(){const q=new URLSearchParams({g:sendRid});const n=$('#sendNote').value.trim(),f=$('#sendFrom').value.trim();if(n)q.set('n',n);if(f)q.set('f',f);
  return location.origin+location.pathname.replace(/index\.html$/,'')+'?'+q.toString()}
let cardFile=null,cardJob=null;function prepCard(){cardFile=null;const job=cardJob=(async()=>{await drawCard();const b=await new Promise(ok=>$('#card').toBlob(ok,'image/jpeg',.9));if(job===cardJob&&b)cardFile=new File([b],'awake-ripple.jpg',{type:'image/jpeg'})})();return job}
let cardT=0;const redraw=()=>{cardFile=null;clearTimeout(cardT);cardT=setTimeout(prepCard,180)};
$('#sendNote').addEventListener('input',redraw);$('#sendFrom').addEventListener('input',redraw);
function openSend(){sendRid=CUR.id;try{const f=localStorage.getItem('awake-from');if(f&&!$('#sendFrom').value)$('#sendFrom').value=f}catch(e){}prepCard();sheet('shSend')}
function chime(){if(!AC||!P.sound||AC.state!=='running')return;const t0=AC.currentTime;
  [[880,0],[1318.5,.32],[1760,.64]].forEach(([f,d],i)=>{[1,2.76,5.4].forEach((m,k)=>{const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=f*m;
    const a=(i===2?.018:.035)/(k+1)**1.6,t=t0+d;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+2.6/(k+1));o.connect(g).connect(AC.destination);o.start(t);o.stop(t+2.8)})})}
function spread(){initAudio();chime();
  const note=$('#sendNote').value.trim(),from=$('#sendFrom').value.trim();
  const m=document.createElement('div');m.className='moment';m.innerHTML='<i class="rg"></i><i class="rg"></i><i class="rg"></i><i class="rg"></i><div class="msg"><b>Your ripple is on its way</b><span>A thought for someone, carried by you.</span></div>';app.appendChild(m);
  [[.62,.5],[.5,.62],[.72,.66],[.4,.55]].forEach(([x,y],i)=>setTimeout(()=>{ring(x,y,true);if(i<2)plip(.5)},300+i*420));
  app.classList.add('sentglow');setTimeout(()=>app.classList.remove('sentglow'),2600);
  setTimeout(()=>{const fr=document.createElementNS('http://www.w3.org/2000/svg','svg');fr.setAttribute('viewBox','0 0 34 22');fr.setAttribute('class','flyring');fr.innerHTML='<ellipse cx="17" cy="11" rx="15" ry="9" fill="none" stroke="var(--acc)" stroke-width="2"/><ellipse cx="17" cy="11" rx="8" ry="4.6" fill="none" stroke="var(--acc)" stroke-width="1.5"/>';
    const ar=app.getBoundingClientRect(),bc=$('#tabGarden').getBoundingClientRect(),sx=ar.width/2-17,sy=ar.height/2+70;fr.style.left=sx+'px';fr.style.top=sy+'px';app.appendChild(fr);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{fr.style.transform=`translate(${bc.left+bc.width/2-17-sx}px,${bc.top+bc.height/2-11-sy}px) scale(.6)`;fr.style.opacity='.2'}));
    setTimeout(()=>{fr.remove();const b=$('#tabGarden');b.classList.remove('pulse');void b.offsetWidth;b.classList.add('pulse')},1150)},2400);
  setTimeout(()=>m.remove(),4400)}
function markSent(){S.sent.push({rid:sendRid,at:Date.now()});if(S.sent.length>200)S.sent.shift();saveState();try{localStorage.setItem('awake-from',$('#sendFrom').value.trim())}catch(e){}}
function passOn(btn){initAudio();plip(.7);
  const a=app.getBoundingClientRect(),r=btn.getBoundingClientRect(),fx=document.createElement('div');fx.className='tapfx';
  Object.assign(fx.style,{left:(r.left-a.left+r.width/2)+'px',top:(r.top-a.top+r.height/2)+'px'});fx.innerHTML='<i></i><i></i><i></i>';app.appendChild(fx);
  btn.classList.remove('pulse');void btn.offsetWidth;btn.classList.add('pulse');
  const t=$('#thought');t.classList.remove('lift');void t.offsetWidth;t.classList.add('lift');
  setTimeout(()=>fx.remove(),1400);setTimeout(openSend,520)}
$('#sendGo').onclick=async()=>{const r=ripBy(sendRid),url=giftURL(),note=$('#sendNote').value.trim();
  if(document.documentElement.classList.contains('in-claude')){const from=$('#sendFrom').value.trim();try{await navigator.clipboard.writeText(r.memo+(note?'\n\n'+note:'')+(from?'\n\nfrom '+from:'')+'\n\nA Ripple from AWAKE');toast('Message copied. Paste it to your friend.')}catch(e){toast('Press and hold the card to share it')}markSent();closeSheet();setTimeout(spread,500);return}
  const text=r.memo+(note?'\n\n'+note:'')+'\n\nA Ripple for you: '+url;
  const ok=()=>{markSent();closeSheet();setTimeout(spread,500)};
  if(!navigator.share){try{await navigator.clipboard.writeText(text);toast('Link copied. Paste it to your friend.');ok()}catch(e){toast('Sharing isn’t available here')}return}
  try{await navigator.share({url});ok()}catch(e){/* cancelled or failed: nothing was sent */}};
$('#sendCopy').onclick=async()=>{const r=ripBy(sendRid),n=$('#sendNote').value.trim();try{await navigator.clipboard.writeText(r.memo+(n?'\n\n'+n:'')+'\n\nA Ripple for you: '+giftURL());toast('Link copied');markSent();closeSheet();setTimeout(spread,500)}catch(e){toast('Couldn’t copy here')}};


/* ---------- receiving a gift link ---------- */
let GIFT=false;
function openGift(){const q=new URLSearchParams(location.search),g=q.get('g');if(!g||!isRip(g))return false;
  GIFT=true;setRipple(g);const from=(q.get('f')||'').slice(0,30).trim(),note=(q.get('n')||'').slice(0,120).trim();
  $('#giftH').textContent=from?from+' thought of you':'Someone thought of you';$('#giftNote').textContent=note?'“'+note+'”':'';
  $('#giftMeta').textContent=CUR.title+' · about '+durOf(CUR)+' seconds';return true}
$('#gListen').onclick=()=>playNar(0);$('#gRead').onclick=()=>{initAudio();go('sRead')};

/* ---------- reflection font ---------- */
const FONTS={newsreader:'"Newsreader"',lora:'"Lora Italic","Lora"',garamond:'"EB Garamond"',literata:'"Literata"'};
function applyFont(){if(!FONTS[P.font])P.font='literata';document.documentElement.style.setProperty('--voice',FONTS[P.font]+',Georgia,serif');
  $$('#fontSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===P.font));
  const fam=FONTS[P.font].split(',')[0];(document.fonts?.load?document.fonts.load('italic 500 40px '+fam):Promise.resolve()).then(()=>{try{fitPhrases();if(cur==='sSettle')fitThought()}catch(e){}})}

applyFont();

/* ---------- music ---------- */
const mBuf={}; let mSrc=null, mGain=null, mLoading=false;
function renderMusicSeg(){$$('#musicSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===P.music))}
async function setMusic(id){
  P.music=id; savePrefs(); renderMusicSeg(); if(!AC)return;
  if(!mGain){mGain=AC.createGain();mGain.gain.value=0;mGain.connect(AC.destination)}
  const old=mSrc; mSrc=null; if(old){old._g.gain.setTargetAtTime(0,AC.currentTime,.6);setTimeout(()=>{try{old.stop()}catch(e){}},3000)}
  if(id==='off'||!P.sound||P.mv<=0){applyLevels();return}
  mLoading=true;applyLevels();
  try{if(!mBuf[id]){const r=await fetch('audio/music-'+id+'.mp3');mBuf[id]=await AC.decodeAudioData(await r.arrayBuffer())}}catch(e){mLoading=false;toast('Music could not load');return}
  mLoading=false;
  if(P.music!==id||mSrc||!P.sound||P.mv<=0)return;
  const src=AC.createBufferSource(),g=AC.createGain();src.buffer=mBuf[id];src.loop=true;g.gain.value=0;src.connect(g).connect(mGain);src._g=g;src.start();g.gain.setTargetAtTime(1,AC.currentTime,.9);mSrc=src;applyLevels();
}


/* ---------- nature sounds: one quiet soundscape per painting (loops made in-house, see ROADMAP) ---------- */
const NAT_BY_IMG={'r2':'lake','r3':'breeze','r4':'birds','r5':'breeze','r6':'lake','r7':'rain','r8':'lake','r9':'birds','r10':'lake','r11':'breeze','r12':'breeze',
  '01-morning-window':'birds','02-light-through-clouds':'breeze','03-songbird':'birds','04-misty-lake':'lake','05-hillside-bench':'birds','06-dandelion-seeds':'breeze',
  '07-golden-ginkgo':'breeze','08-moonlit-mountains':'night','09-river-stones':'stream','10-quiet-rowboat':'lake','11-rays-of-light':'breeze','12-tea-and-flowers':'birds',
  '13-misty-forest':'breeze','14-little-bird':'birds','15-ocean-sunset':'ocean','16-water-lily':'lake','17-country-path':'birds','18-crescent-moon':'night',
  'lantern-doorway-minimal':'birds','stone-lantern-sakura':'birds','torii-gate-lake':'lake'};
function natFor(rid){if(rid==='r1')return 'birds';const im=(ART[rid]&&ART[rid].img)||'';const k=im.split('/').pop().replace(/\.jpg$/,'');return NAT_BY_IMG[k]||'breeze'}
const nBuf={};let nSrc=null,nGain=null,nKind='',nOld=[];
const NAT_PAD=.25,NAT_LEN=40;            // each file: 0.25 s lead-in, a seamless 40 s loop, 0.25 s tail
async function setNature(kind){
  if(!AC||kind===nKind)return;
  if(!P.sound||P.nv<=0||app.classList.contains('sp-garden')){if(nSrc){fadeStop(nSrc);nSrc=null}nKind='';return}
  nKind=kind;
  if(!nGain){nGain=AC.createGain();nGain.gain.value=0;nGain.connect(AC.destination)}
  // one soundscape at a time: cut any earlier fade short, fade the current one out, then the new one comes in
  const now=AC.currentTime,old=nSrc;nSrc=null;
  nOld.forEach(x=>{try{x._g.gain.cancelScheduledValues(now);x._g.gain.setValueAtTime(x._g.gain.value,now);x._g.gain.linearRampToValueAtTime(0,now+.06);x.stop(now+.1)}catch(e){}});nOld=[];
  if(old){try{const g=old._g.gain;g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);g.linearRampToValueAtTime(0,now+.7);old.stop(now+.75);nOld.push(old);old.onended=()=>{nOld=nOld.filter(x=>x!==old)}}catch(e){}}
  applyLevels();
  try{if(!nBuf[kind]){const r=await fetch('audio/nature-'+kind+'.mp3');const b=await AC.decodeAudioData(await r.arrayBuffer());
    for(const k in nBuf)if(k!==kind&&k!==(old&&old._k))delete nBuf[k];nBuf[kind]=b}}catch(e){return}
  if(nKind!==kind||nSrc)return;
  const src=AC.createBufferSource(),g=AC.createGain(),b=nBuf[kind];src.buffer=b;src.loop=true;
  const lead=Math.max(0,Math.min(NAT_PAD,(b.duration-NAT_LEN)/2));src.loopStart=lead;src.loopEnd=lead+Math.min(NAT_LEN,b.duration-2*lead);
  const t0=AC.currentTime,wait=nOld.length?.7:0;g.gain.value=0;g.gain.setValueAtTime(0,t0+wait);g.gain.linearRampToValueAtTime(1,t0+wait+1.6);src.connect(g).connect(nGain);src._g=g;src._k=kind;src.start(0,lead+Math.random()*20);nSrc=src;applyLevels();
}
new MutationObserver(()=>applyLevels()).observe(app,{attributes:true,attributeFilter:['class']});
const VOL_OK=(()=>{try{const a=document.createElement('audio');a.volume=.5;return Math.abs(a.volume-.5)<.01}catch(e){return false}})();
if(!VOL_OK){const v=$('#vVol');if(v){v.previousElementSibling.hidden=true;v.hidden=true;const h=document.createElement('p');h.className='hint';h.textContent='The voice follows your device’s volume.';v.parentElement.after(h)}}
window.AWNAT=()=>({kind:nKind,playing:!!nSrc,gain:nGain?+nGain.gain.value.toFixed(3):0,loop:nSrc?[+nSrc.loopStart.toFixed(3),+nSrc.loopEnd.toFixed(3),+nSrc.buffer.duration.toFixed(3)]:null});

/* ---------- screens ---------- */
let cur='sToday';
function fitRead(){const sr=$('#sRead'),col=sr&&sr.querySelector('.col');if(!col||cur!=='sRead')return;
  const cs=getComputedStyle(sr),avail=sr.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
  let f=Math.min(26,parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--linef'))||24);col.style.setProperty('--fitf',f+'px');
  while(f>13&&col.scrollHeight>avail){f-=1;col.style.setProperty('--fitf',f+'px')}}
function go(id){app.dataset.scr=id;if(id===cur)return;if(id==='sRead')setTimeout(()=>requestAnimationFrame(fitRead),30);$('#'+cur).classList.remove('on');cur=id;requestAnimationFrame(()=>{if(cur!==id)return;document.querySelectorAll('.screen.on').forEach(e=>{if(e.id!==id)e.classList.remove('on')});$('#'+id).classList.add('on')});app.classList.toggle('dim',id==='sToday'||id==='sLib');app.classList.toggle('reading',id==='sRead');if(id!=='sPlay')pauseNar();if(id==='sSettle')renderSettle();if(id==='sToday')renderChip()}

/* narration */
let settleT=0, capIdx=-2, capFlip=false;
const V=()=>{const tv=TIM[CUR.id]||{},k=tv[P.voice]?P.voice:'bella',x=tv[k]||{t:[],d:30};return {src:'audio/'+CUR.id+'-'+k+'.mp3?v=3',t:x.t,d:x.d}};
const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function setSrc(){const want=V().src;if(!nar.src.endsWith(want)){nar.src=want;nar.load()}$('#tDur').textContent=fmt(V().d)}
function showCap(i){
  if(i===capIdx)return; capIdx=i; capFlip=!capFlip;
  const inn=capFlip?$('#capA'):$('#capB'), out=capFlip?$('#capB'):$('#capA');
  out.classList.remove('show');out.classList.add('out');
  if(i<0)return;
  inn.classList.remove('out','show');inn.classList.toggle('last',i===LINES.length-1);inn.innerHTML=phr(PH[i]);
  void inn.offsetWidth; inn.classList.add('show');
}
function lineAt(t){const T=V().t;for(let i=T.length-1;i>=0;i--){const nxt=T[i+1]?T[i+1][0]:V().d;if(t>=T[i][0]-.25&&t<Math.min(T[i][1]+1.3,nxt-.45))return i;if(t>=T[i][0])return -1}return -1}
let tick=false;
let done=false,maxT=0;
function loop(){if(!tick)return;const t=nar.currentTime||0,d=nar.duration||V().d;if(!seeking){if(done||t>=d-.15)showCap(-1);else if(t<maxT-1);else{maxT=Math.max(maxT,t);showCap(lineAt(t))}}const p=Math.min(1000,t/d*1000);const sk=$('#seek');if(!seeking){sk.value=p;sk.style.setProperty('--p',p/10+'%');$('#tCur').textContent=fmt(t)}requestAnimationFrame(loop)}
let seeking=false;
function playIcon(playing){$('#playIco').innerHTML=playing?'<path d="M7.5 5h3v14h-3zM13.5 5h3v14h-3z"/>':'<path d="M8 5.5v13l10.5-6.5z"/>';$('#bPlay').setAttribute('aria-label',playing?'Pause':'Play')}
async function playNar(from){
  initAudio(); setSrc(); clearTimeout(settleT); done=false; maxT=from||0;
  if(from!=null){try{nar.currentTime=from}catch(e){}}
  go('sPlay'); capIdx=-2;
  try{await nar.play()}catch(e){toast('Tap play to begin');playIcon(false);return}
  playIcon(true); if(!tick){tick=true;loop()}
}
function pauseNar(){nar.pause();playIcon(false)}
nar.addEventListener('ended',()=>{done=true;playIcon(false);showCap(-1);settleT=setTimeout(()=>go('sSettle'),1300)});
nar.addEventListener('pause',()=>{playIcon(false);applyLevels()});
nar.addEventListener('play',()=>{playIcon(true);applyLevels()});
nar.addEventListener('playing',()=>{if(done&&!nar.ended){done=false;maxT=nar.currentTime||0;capIdx=-2}});
$('#bListen').onclick=()=>playNar(0);
$('#bPlay').onclick=()=>{nar.paused?(clearTimeout(settleT),done&&(done=false,maxT=0),initAudio(),nar.play().catch(()=>{}),tick||(tick=true,loop())):pauseNar()};
$('#bRestart').onclick=()=>playNar(0);
$('#bSkip').onclick=()=>go('sSettle');
const seek=$('#seek');
seek.addEventListener('input',()=>{seeking=true;seek.style.setProperty('--p',seek.value/10+'%');const d=nar.duration||V().d;$('#tCur').textContent=fmt(seek.value/1000*d)});
seek.addEventListener('change',()=>{const d=nar.duration||V().d;try{nar.currentTime=seek.value/1000*d}catch(e){}maxT=seek.value/1000*d;done=false;seeking=false;capIdx=-2});
/* touch/mouse scrubbing: grab anywhere on the bar, follows the finger, captions update live */
{const tr=seek.parentElement;let pid=null;
 const at=e=>{const r=seek.getBoundingClientRect(),tw=16,f=Math.min(1,Math.max(0,(e.clientX-r.left-tw/2)/(r.width-tw)));const v=Math.round(f*1000),d=nar.duration||V().d,t=f*d;
   seek.value=v;seek.style.setProperty('--p',v/10+'%');$('#tCur').textContent=fmt(t);showCap(lineAt(t));return t};
 tr.addEventListener('pointerdown',e=>{if(e.button>0||e.target.closest('span'))return;e.preventDefault();pid=e.pointerId;try{tr.setPointerCapture(pid)}catch(_){}seeking=true;tr.classList.add('drag');at(e)});
 tr.addEventListener('pointermove',e=>{if(e.pointerId===pid)at(e)});
 const end=e=>{if(e.pointerId!==pid)return;pid=null;tr.classList.remove('drag');const t=at(e);try{nar.currentTime=t}catch(_){}maxT=t;done=false;seeking=false;capIdx=-2;showCap(lineAt(t))};
 tr.addEventListener('pointerup',end);tr.addEventListener('pointercancel',e=>{if(e.pointerId!==pid)return;pid=null;tr.classList.remove('drag');seeking=false;capIdx=-2});}

/* reading */

const toRead=()=>{initAudio();go('sRead')};
$('#bRead').onclick=toRead; $('#bToRead').onclick=toRead;
$('#bReadDone').onclick=()=>go('sSettle');
$('#bReadListen').onclick=()=>playNar(0);

/* settle */
function fitThought(){const t=$('#thought');t.classList.remove('wrap');t.style.removeProperty('font-size');const w=t.parentElement.clientWidth;let f=parseFloat(getComputedStyle(t).fontSize),n=0;while(t.scrollWidth>w&&f>16&&n++<40){f-=1;t.style.setProperty('font-size',f+'px','important')}if(f<(innerWidth<600?20:30)){t.classList.add('wrap');t.style.removeProperty('font-size')}}
function fitPhrases(){
  const land=innerWidth>innerHeight&&innerWidth>=760; const root=document.documentElement;
  if(!land){root.style.removeProperty('--capf');root.style.removeProperty('--linef');return}
  const longest=PH.flatMap(x=>x.split('|')).sort((a,b)=>b.length-a.length).slice(0,4);
  const m=document.createElement('span');m.style.cssText='position:absolute;visibility:hidden;white-space:nowrap;font-family:var(--voice);font-style:italic;font-weight:500;font-size:100px';document.body.appendChild(m);
  let wmax=0;for(const t of longest){m.textContent=t;wmax=Math.max(wmax,m.getBoundingClientRect().width)}m.remove();
  const vw=app.clientWidth||innerWidth,avail=(document.querySelector('#sPlay .col').clientWidth||Math.min(600,vw*.86))*.985;
  root.style.setProperty('--capf',Math.min(38,100*avail/wmax)+'px');
  const ra=(document.querySelector('#sRead .col').clientWidth||Math.min(700,vw*.86))*.97;root.style.setProperty('--linef',Math.min(28,100*ra/wmax*.9)+'px');
}
/* All text sizing in one place. iOS resizes the app while it is in the background (app-switcher snapshots),
   so sizes are only measured while the app is on screen, and measured again from scratch on return. */
function refitText(){if(document.hidden)return;try{fitPhrases()}catch(e){}try{fitRead()}catch(e){}try{if(cur==='sSettle')fitThought()}catch(e){}}
let refitT=0;const refitSoon=()=>{cancelAnimationFrame(refitT);refitT=requestAnimationFrame(()=>requestAnimationFrame(refitText))};
addEventListener('resize',()=>{if(!document.hidden)refitSoon()});
/* iPadOS can bring the app back with a stale window size and leave a strip on the right that is never repainted
   (old snapshots show through it). Nudge the page to re-read the window size and redraw everything. */
function repaintAll(){if(document.hidden)return;const d=document.documentElement;d.style.height='calc(100% + 1px)';void d.offsetHeight;
  requestAnimationFrame(()=>{d.style.height='';void d.offsetHeight;try{scrollTo(0,0)}catch(e){}app.style.transform='translateZ(0)';
    requestAnimationFrame(()=>{app.style.transform='';lastWH='';fit()})})}
const onBack=()=>{if(document.hidden)return;repaintAll();refitSoon();setTimeout(()=>{repaintAll();refitText()},350);setTimeout(()=>{repaintAll();refitText()},900)};
document.addEventListener('visibilitychange',onBack);addEventListener('pageshow',onBack);addEventListener('focus',onBack);
document.fonts?.ready?.then(refitText);setTimeout(refitText,300);
function renderSettle(){requestAnimationFrame(fitThought);remBtn();
  const g=window.AWG,k=!!(g&&g.isKept(CUR.id)),e=g&&g.entryFor(CUR.id);
  $('#aKeep').classList.toggle('yes',k);$('#aKeep span').textContent=k?'Kept':'Keep';$('#aKeep').setAttribute('aria-pressed',k);
  const tx=e&&e.text;$('#myNote').classList.toggle('has',!!tx);$('#myNoteTx').textContent=tx||'';$('#myNoteTx').classList.remove('emp');
  $('#aNote span').textContent=tx?'Edit note':'Note';
  renderNext();
}
$('#aKeep').onclick=()=>{window.AWG&&AWG.toggleKeep(CUR.id);renderSettle()};
$('#aNote').onclick=()=>{window.AWG&&AWG.noteOn(CUR.id)};
$('#aSend').onclick=e=>passOn(e.currentTarget);
$('#aReplay').onclick=()=>playNar(0);
$('#aNotice').onclick=()=>{window.AWG&&AWG.noticeAfter(CUR.id)};

/* today chip */
function renderChip(){const c=$('#chip'),it=window.AWG&&AWG.daily();c.hidden=!it;if(!it)return;$('#chipLb').textContent='From your garden';$('#chipTx').textContent=it.text}
$('#chip').onclick=()=>{window.AWGS&&AWGS.setSpace('garden')};
function renderBadge(){}

/* sheets */
let openSh=null; const stack=[];
function sheet(id){const el=$('#'+id);stack.push({el,f:document.activeElement});openSh=el;el.style.zIndex=9+stack.length;el.classList.add('on');$('#scrim').classList.add('on');setTimeout(()=>(el.querySelector('textarea,.sw,button.x')||el).focus({preventScroll:true}),350)}
function closeSheet(){const top=stack.pop();if(!top)return;try{renderSettle();renderChip()}catch(e){}top.el.classList.remove('on');openSh=stack.length?stack[stack.length-1].el:null;if(!openSh)$('#scrim').classList.remove('on');top.f?.focus?.({preventScroll:true})}
$('#scrim').onclick=closeSheet; $$('[data-close]').forEach(b=>b.onclick=closeSheet);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet();if(e.key===' '&&cur==='sPlay'&&!openSh&&e.target===document.body){e.preventDefault();$('#bPlay').click()}});

/* notes */
let editId=null;
function openNote(id){editId=id;const n=id&&S.notes[id];$('#noteOn').textContent=ripBy(n?n.rid:CUR.id).memo;$('#noteTx').value=n?n.text:'';$('#noteMemo').checked=id?S.pool.includes(id):false;$('#noteH').textContent=id?'Edit your note':'A note to yourself';const d=$('#noteDel');d.hidden=!id;d.textContent='Delete';d.dataset.arm='';sheet('shNote')}
$('#noteDel').onclick=e=>{const b=e.currentTarget;if(!editId)return;  const id=editId;delete S.notes[id];saveNote(id);const i=S.pool.indexOf(id);if(i>=0)S.pool.splice(i,1);if(S.pin===id)S.pin=null;saveState();closeSheet();toast('Note deleted');renderSettle();renderChip();if(openColl)renderColl()};
$('#myNote').onclick=()=>{window.AWG&&AWG.noteOn(CUR.id)};
$('#noteSave').onclick=()=>{
  const tx=$('#noteTx').value.trim();
  const id=editId||('n_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6));
  S.notes[id]={text:tx.slice(0,2000),at:editId?S.notes[id].at:Date.now(),rid:editId?(S.notes[id].rid||'r1'):CUR.id};
  const inPool=S.pool.includes(id), want=$('#noteMemo').checked;
  if(want&&!inPool)S.pool.push(id); if(!want&&inPool){S.pool.splice(S.pool.indexOf(id),1);if(S.pin===id)S.pin=null}
  saveNote(id);saveState();closeSheet();toast(editId?'Note updated':'Note saved');renderSettle();if(openColl)renderColl();
};

/* collection */
let openColl=false, confirmDel=null;
function renderColl(){
  const m=todayMemo(), c=cands();
  const fmtD=ts=>new Date(ts).toLocaleDateString(undefined,{day:'numeric',month:'short'});
  let h=`<div class="lbl" style="margin-top:6px">On your home screen</div>
  <button class="widget" id="wPrev"><span class="art" role="img" aria-label="Watercolor teahouse"></span><span><small>${S.pin&&m&&S.pin===m.id?'Pinned':'Today'} · awake</small><b>${m?esc(m.text):'Your memo will appear here'}</b></span></button>
  <p class="hint">Your thoughts rotate one per day, without repeats until each has appeared. Turn on Daily notification in Settings to receive them. Pin one to keep it here.</p>`;
  const row=x=>{const inP=S.pool.includes(x.id),pin=S.pin===x.id,note=x.kind==='note';
    return `<div class="item">${note?`<button class="qbtn" data-edit="${x.id}" aria-label="Edit note"><q class="${x.empty?'emp':''}">${x.empty?'Empty note':esc(x.text)}</q></button>`:`<q>${esc(x.text)}</q>`}<div class="src">${esc(note?'Note on '+x.src+' · '+fmtD(S.notes[x.id].at):x.src+(S.kept[x.id]?' · kept '+fmtD(S.kept[x.id]):''))}</div>
    <div class="tools"><label class="chk"><input type="checkbox" class="sw" data-pool="${x.id}" ${inP?'checked':''} ${x.empty?'disabled':''}> My thoughts</label>
    <button class="tb" data-pin="${x.id}" aria-pressed="${pin}" ${inP?'':'disabled style="opacity:.45"'}>${pin?'Pinned':'Pin'}</button>
    ${note?`<button class="tb" data-edit="${x.id}">Edit</button>`:`<button class="tb" data-open="${x.id}">Open</button><button class="tb" data-remind="${x.id}">Remind</button>`}
    ${confirmDel===x.id?`<button class="tb warn" data-del="${x.id}">${note?'Delete':'Remove'}?</button><button class="tb" data-nodel="1">No</button>`:`<button class="tb" data-ask="${x.id}" aria-label="${note?'Delete note':'Remove from collection'}">${note?'Delete':'Remove'}</button>`}</div></div>`};
  if(S.sent.length){const n=Math.min(S.sent.length,9);h+=`<div class="lbl">Ripples you’ve sent</div><div class="rings"><svg width="64" height="40" viewBox="0 0 64 40" aria-hidden="true">${Array.from({length:n},(_,i)=>`<ellipse cx="32" cy="20" rx="${4+i*3.3}" ry="${2+i*1.9}" fill="none" stroke="var(--acc)" stroke-width="1.2" opacity="${1-i*.08}"/>`).join('')}</svg><p>Each ring is a thought you passed on to someone.</p></div>`}
  const kept=c.filter(x=>x.kind==='ripple'), notes=c.filter(x=>x.kind==='note');
  h+=`<div class="lbl">Kept thoughts</div>`+(kept.length?kept.map(row).join(''):`<div class="empty">Thoughts you keep from a Ripple gather here.</div>`);
  h+=`<div class="lbl">Your notes</div>`+(notes.length?notes.map(row).join(''):`<div class="empty">Notes you write after a Ripple live here. No prompts, no minimum.</div>`);
  $('#collBody').innerHTML=h;
}
$('#bColl').onclick=()=>{openColl=true;confirmDel=null;renderColl();sheet('shColl')};
$('#collBody').addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b)return; const d=b.dataset;
  if(b.id==='wPrev'){closeSheet();const m=todayMemo();if(m){setRipple(m.kind==='note'?m.rid:m.id);go('sSettle')}else go('sToday');return}
  if(d.pin){S.pin=S.pin===d.pin?null:d.pin;saveState()}
  else if(d.edit){openNote(d.edit);return}
  else if(d.open){closeSheet();setRipple(d.open);go('sSettle');return}
  else if(d.remind){openRemind(d.remind);return}
  else if(d.ask){d.del=d.ask;const id=d.ask;if(isRip(id)){delete S.kept[id];const i=S.pool.indexOf(id);if(i>=0)S.pool.splice(i,1)}else{delete S.notes[id];saveNote(id);const i=S.pool.indexOf(id);if(i>=0)S.pool.splice(i,1)}if(S.pin===id)S.pin=null;saveState();toast(isRip(id)?'Removed':'Note deleted')}
  else if(d.nodel){confirmDel=null}
  else if(d.del){const id=d.del;if(isRip(id)){delete S.kept[id];const i=S.pool.indexOf(id);if(i>=0)S.pool.splice(i,1)}else{delete S.notes[id];saveNote(id);const i=S.pool.indexOf(id);if(i>=0)S.pool.splice(i,1)}if(S.pin===id)S.pin=null;confirmDel=null;saveState();toast('Removed')}
  else return;
  renderColl();renderSettle();renderChip();
});
$('#collBody').addEventListener('change',e=>{const id=e.target.dataset.pool;if(!id)return;const i=S.pool.indexOf(id);if(e.target.checked&&i<0)S.pool.push(id);if(!e.target.checked&&i>=0){S.pool.splice(i,1);if(S.pin===id)S.pin=null}saveState();renderColl();renderSettle();renderChip()});
document.addEventListener('transitionend',e=>{if(e.target.id==='shColl'&&!e.target.classList.contains('on'))openColl=false});

/* sound sheet */
$('#bSound').onclick=()=>{initAudio();renderMusicSeg();$$('#voiceSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===P.voice));$('#sOn').checked=P.sound;$('#vVol').value=P.vv;$('#mVol').value=P.mv;$('#nVol').value=P.nv;['vVol','mVol','nVol'].forEach(k=>$('#'+k).style.setProperty('--p',$('#'+k).value+'%'));sheet('shSound')};
$('#sOn').onchange=e=>{P.sound=e.target.checked;savePrefs();applyLevels()};
['vVol','mVol','nVol'].forEach(k=>$('#'+k).addEventListener('input',e=>{P[{vVol:'vv',mVol:'mv',nVol:'nv'}[k]]=+e.target.value;e.target.style.setProperty('--p',e.target.value+'%');savePrefs();applyLevels()}));

/* tap anywhere on the paper to send a ripple */
$('#ui').addEventListener('pointerdown',e=>{
  if(e.target.closest('button,input,textarea,a,label'))return;
  const r=scene.getBoundingClientRect(), fx=(e.clientX-r.left)/r.width, fy=(e.clientY-r.top)/r.height;
  initAudio(); ring(fx,fy,true); plip(.8); if(RM.matches){drawStatic();drawRings(0)}
});

/* toast */
let tt=0; function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2200)}

/* ---------- boot ---------- */
applyLevels(); setRipple(isRip(location.hash.slice(1))?location.hash.slice(1):todayRip().id); layout(); renderChip();

const art=$('#art'); let booted=false; const boot=()=>{if(booted)return;booted=true;$('#splash').classList.add('go');app.classList.add('ready','dim');const gi=openGift();if(gi&&app.classList.contains('sp-garden')){app.classList.remove('sp-garden')}cur=gi?'sGift':app.classList.contains('sp-garden')?'sGarden':'sToday';$$('.screen.on').forEach(x=>{if(x.id!==cur)x.classList.remove('on')});$('#'+cur).classList.add('on');startFx()};
const firstToday=(()=>{try{const d=new Date().toDateString(),k='awake-lastopen',was=localStorage.getItem(k);localStorage.setItem(k,d);return was!==d}catch(e){return true}})();
const splashMin=RM.matches||!firstToday?450:2600, t0=performance.now();
const whenArt=()=>setTimeout(boot,Math.max(0,splashMin-(performance.now()-t0)));
art.complete?whenArt():(art.onload=whenArt,art.onerror=whenArt);
setTimeout(boot,5000);

/* saved thoughts live on this device (localStorage) */

/* small API for the other spaces (js/shell.js, js/garden.js) */
window.AW={$,$$,esc,go,sheet,closeSheet,toast,ripBy,isRip,setRipple,todayRip,openFromHash,cur:()=>cur,CUR:()=>CUR,syncPool:f=>syncPool(f),renderChip:()=>renderChip(),renderSettle:()=>{try{renderSettle()}catch(e){}},LS};
}
