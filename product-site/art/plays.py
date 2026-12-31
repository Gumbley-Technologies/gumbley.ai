"""What each loop is made of. Kept apart from scenes.py so that export.py can read it without Blender.

LOOPS: scene -> acts in the order they play, as (act, how, rest).
  how   'on'    plays once, forward. For things that can't run backwards, such as writing.
        'back'  plays there and back.
        'rev'   plays once, backwards.
  rest  frames he holds still at the end of the act (and, for 'back', before it too).
STEPS: act -> how many steps it takes. An act runs from frame 0 to STEPS.
An act has to start in the pose the one before it ended in, and the last one has to end where the first began.
The very first frame is also the still picture that visitors see before the loop starts.
"""
LOOPS = {
    'write': [(1, 'back', 5), (2, 'on', 3), (3, 'back', 6), (4, 'on', 4), (0, 'on', 2)],
    'read': [(0, 'back', 6), (1, 'back', 5), (2, 'back', 5)],
    'plan': [(0, 'on', 4), (1, 'back', 5), (2, 'back', 5), (0, 'rev', 4)],
    'approve': [(0, 'back', 6), (1, 'back', 6), (2, 'back', 4)],
    'api': [(1, 'back', 4), (2, 'back', 3), (3, 'on', 8), (0, 'on', 4)],
    'plus': [(1, 'back', 4), (2, 'on', 3), (3, 'back', 3), (4, 'on', 3), (0, 'on', 2)],
    'models': [(0, 'back', 4), (1, 'back', 4)],
    'one': [(0, 'back', 4), (1, 'back', 4), (2, 'back', 4)],
    'team': [(0, 'back', 4), (1, 'back', 4), (2, 'back', 4)],
    'peek': [(0, 'back', 4), (1, 'back', 4), (2, 'back', 4)],
}
TRADES = ('shoot', 'mop', 'party', 'salon', 'pipe', 'venue', 'florist', 'teach')
LOOPS |= {k: [(0, 'on' if k in ('shoot', 'mop') else 'back', 4), (1, 'back', 5)] for k in TRADES}
STEPS = {
    'write': (33, 14, 33, 14, 20), 'read': (28, 16, 16), 'plan': (26, 22, 16), 'approve': (22, 20, 22), 'api': (28, 14, 20, 16),
    'plus': (28, 14, 16, 20, 10), 'models': (26, 20), 'one': (24, 20, 22), 'team': (24, 22, 24), 'peek': (24, 22, 24),
}
STEPS |= {k: (36 if k in ('shoot', 'mop') else 24, 16) for k in TRADES}
