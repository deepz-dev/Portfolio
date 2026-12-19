type Song = [spotifyId: string, title: string, tint: string];

// Each artist has three shuffle pools. The Spotify ID also names the cover in public/record-art.
export const catalog = {
  'Lana Del Rey': [
    [
      ['5Y6nVaayzitvsD5F7nr3DV', 'West Coast', '#535353'],
      ['1NZs6n6hl8UuMaX0UC0YTz', 'Brooklyn Baby', '#535353'],
      ['6GGtHZgBycCgGBUhZo81xe', 'Say Yes To Heaven', '#744647'],
      ['0fBSs3fRoh1yJcne77fdu9', 'Video Games', '#665006'],
      ['0Oqc0kKFsQ6MhFOLBNZIGX', 'Doin\' Time', '#9f0001'],
      ['3hwQhakFwm9soLEBnSDH17', 'Venice Bitch', '#9f0001'],
    ],
    [
      ['3BJe4B8zGnqEdQPMvfVjuS', 'Summertime Sadness', '#665006'],
      ['4Ouhoi2lAhrLJKFzUqEzwl', 'Born To Die', '#665006'],
      ['2mdEsXPu8ZmkHRRtAdC09e', 'Cinnamon Girl', '#9f0001'],
      ['20Dr6PsU4KweNgqDw7Vo0I', 'Diet Mountain Dew', '#355287'],
      ['4jZWeEaLCnwYtLnVEN6BYV', 'Blue Jeans', '#355287'],
      ['198Cw0GNgFNcKTdezJ4xNW', 'Chemtrails Over The Country Club', '#585252'],
    ],
    [
      ['2nMeu6UenVvwUktBCpLMK9', 'Young And Beautiful', '#003048'],
      ['0rbuGVyW18IpX0bhA3P4Oh', 'Dark Paradise', '#355287'],
      ['45dAw6GXEsogcDF3NUgj3O', 'Radio', '#355287'],
      ['5nW4z3pfZgJAJ2QTCz9AIE', 'A&W', '#404850'],
      ['3lG6OtGDsYAOALxEmubQQm', 'Happiness is a butterfly', '#9f0001'],
      ['1y3r6RXiJZNBV1EI0NggpS', 'Ultraviolence', '#535353'],
    ],
  ],
  'The Weeknd': [
    [
      ['0VjIjW4GlUZAMYd2vXMi3b', 'Blinding Lights', '#701010'],
      ['5QO79kh1waicV47BqGRL3g', 'Save Your Tears', '#701010'],
      ['0VO8gYVDSwM1Qdd2GsMoYK', 'Moth To A Flame', '#535353'],
      ['6bnF93Rx87YqUBLSgjiMU8', 'Heartless', '#701010'],
      ['2p8IUWQDrpjuFltbdgLOag', 'After Hours', '#701010'],
      ['37F0uwRSrdzkBiuj0D5UHI', 'Reminder', '#9d002e'],
      ['2vgUijXOTRMnWXDtvgMp2b', 'Take My Breath', '#083040'],
      ['463Zbb2V5mG4mFflg2RS41', 'Can\'t Feel My Face', '#9f0000'],
      ['0stJVUUSrbEwyFHOp2dRu0', 'Open Hearts', '#381800'],
    ],
    [
      ['7MXVkk9YMctZqd1Srtv4MB', 'Starboy', '#9d002e'],
      ['2LBqCSwhJGcFQeTHMVGwy3', 'Die For You', '#9e0028'],
      ['0FIDCNYYjNvPVimz5icugS', 'Timeless', '#381800'],
      ['7CyPwkp0oE8Ro9Dd5CUDjW', 'One Of The Girls', '#9f0000'],
      ['3dhjNA0jGA8vHBQ1VdD6vV', 'I Feel It Coming', '#9d002e'],
      ['11FvynPeozvRw769iN9kV7', 'Call Out My Name', '#9f0000'],
      ['5ejRGE9behn3xx7aUQC1iA', 'I Was Never There', '#4b5369'],
      ['7a0RHaJoqL2Sjf0gra68Pc', 'Cry For Me', '#381800'],
      ['2SLwbpExuoBDZBpjfefCtV', 'Out of Time', '#083040'],
    ],
    [
      ['7fBv7CLKzipRk6EC6TWHOB', 'The Hills', '#535353'],
      ['4F7A0DXBrmUAkp32uenhZt', 'Party Monster', '#9d002e'],
      ['1oGdVdYjeQvojGKDddxLQQ', 'True Colors', '#9d002e'],
      ['15k2nBQJ0teDmPZHrOXL2N', 'Ordinary Life', '#9d002e'],
      ['3KyKxJ4P3pVCgaZwaq2rUC', 'Gasoline', '#083040'],
      ['6zzdyvVWjGrQBraSvuqJPY', 'Starry Eyes', '#083040'],
      ['0bxRSMz5WY1VuMmOhanE4b', 'Baptized In Fear', '#381800'],
      ['5ehXToeJ8Tgc4wMhY42Oul', 'Wake Me Up', '#381800'],
    ],
  ],
  'Harris Jayaraj': [
    [
      ['04E2zxnAxTvfS8JGT0VcBW', 'Vaseegara', '#2f4da3'],
      ['5sPpuZlPVV8sfzS4DjxA6K', 'Nenjukkul Peidhidum', '#585158'],
      ['4fFogPHczXPWf9YjEwgL7F', 'Mundhinam', '#585158'],
      ['3mgu1ZvnUUDDl2lDFdrKaI', 'Nenjil Nenjil', '#992126'],
      ['1XscMS790b4g5GmCnnO8HX', 'Engeyum Kaadhal', '#992126'],
      ['4Y95T07f6zYIY6UFaf4fzf', 'Unakkul Naane', '#101068'],
      ['5W6l8m4lU8ZEZmjbGSr8gT', 'Vaarayo Vaarayo', '#585158'],
      ['0IYB5s8Yd0JH6WmKWIkoXk', 'Ennai Saaithaalae', '#005d52'],
    ],
    [
      ['1d1ICMe7RvIDwTlTDk3X6y', 'Vizhi Moodi', '#4f5800'],
      ['7GfLjLiMpsAlFMQbDkADp2', 'Mun Andhi', '#585158'],
      ['5HQk8dyaejzk5r5eAnEmgK', 'Ava Enna', '#505050'],
      ['5IZNcAuWMmvZkCOflyCRBN', 'Venmathiye', '#2f4da3'],
      ['3KUyEz9KFjlMvamqfK8cfD', 'Azhagiya Theeye', '#2f4da3'],
      ['0nYQxYQc1Rm4aPGZWCdydY', 'Mudhal Mazhai', '#9f0000'],
      ['5hOozccgi7DVihlkh2SvZh', 'Nenje Nenje', '#4f5800'],
      ['4Vc2WdxSMPOlfbMVU79YVD', 'Enadhuyire', '#9f0000'],
    ],
    [
      ['5CuMNBZhwLZyNxJY3N5z0N', 'Oh! Shanthi Shanthi', '#5c541f'],
      ['6S6DFMfhwIZYHUffVzuWOI', 'June Ponal', '#005a6f'],
      ['1RQw9ruSPj5Is7OzqG09Zs', 'Unnaale Unnaale', '#005a6f'],
      ['3m91QZ2pitLaQ0swqHa3wr', 'Hasili Fisiliye', '#585158'],
      ['3GrwPokWyT2IikvhoJPWnO', 'Naani Koni', '#585158'],
      ['0T6z2mf5tb3kv208JXgPj9', 'Nangaai', '#992126'],
      ['0OvT7NWqkjxgAQIdt7IpM0', 'Google Google', '#784445'],
      ['35wKgsKUvaXxNUUzXAmo2J', 'Pala Pala', '#4f5800'],
    ],
  ],
  'Tame Impala': [
    [
      ['2X485T9Z5Ly0xyaghN73ed', 'Let It Happen', '#604868'],
      ['7bxaFZ1O3cHkgLKMsdC3xR', 'Loser', '#535353'],
      ['0xtIp0lgccN85GfGOekS5L', 'Yes I\'m Changing', '#604868'],
    ],
    [
      ['6K4t31amVTZDgR3sKmwUJJ', 'The Less I Know The Better', '#604868'],
      ['5M4yti0QxgqJieUYaEXcpw', 'Eventually', '#604868'],
      ['5h9hkYIBWTZYFRmF6Iz1gt', 'Love/Paranoia', '#604868'],
    ],
    [
      ['5hM5arv9KDbCHS0k9uqwjr', 'Borderline', '#900800'],
      ['52ojopYMUzeNcudsoz7O9D', 'New Person, Same Old Mistakes', '#604868'],
      ['0IuE6FnXPCdZ8NLuuvJRhb', 'On Track', '#900800'],
      ['0mO6oS60RST2sWmN2FKknP', 'One More Hour', '#900800'],
    ],
  ],
  'Anirudh Ravichander': [
    [
      ['1B02UI29t3PTh3m98absaP', 'Naa Ready', '#6c4d00'],
      ['3pDbPKZHrpHAWcJVMsrNwA', 'Hukum', '#582000'],
      ['5AjYjRsiIPAKjRP182ocKB', 'Why This Kolaveri Di?', '#202050'],
    ],
    [
      ['1eZR6ng9BwSfnn9v6Yeia0', 'Arabic Kuthu', '#9f0000'],
      ['0GavMn9kjiQk1yI6118jEY', 'Megham Karukatha', '#005b68'],
      ['4D53C23J5Ss8uqj57onLBb', 'Thenmozhi', '#005b68'],
    ],
    [
      ['167yb2v7OqfOHDL3kUDZwU', 'Naan Pizhai', '#86019e'],
      ['6NwEpX2JUWHVKWfDDfcqC4', 'Idhazhin Oram', '#202050'],
      ['7K6jB44aLJU4FDxCxCo0XN', 'Sirikkadhey', '#86019e'],
    ],
  ],
  'Sai Abhyankkar': [
    [
      ['1zzejMGRYKP5XOa3FmzXfa', 'Katchi Sera', '#9f0000'],
      ['4pCXTYAPgdzMTCsDdDwjy3', 'Oorum Blood', '#99201c'],
    ],
    [
      ['0MTdYgTZ25sLCO6kVnDoje', 'Aasa Kooda', '#7f4200'],
      ['4yur1GSBfuS1VADyUYocqd', 'Pavazha Malli', '#0d5c55'],
    ],
    [
      ['1uQU9b93tlMlMoZ0h2bRgf', 'Sithira Puthiri', '#9f0000'],
      ['6jJHYbJReFfR2ieGzRP5bq', 'Radhimaa', '#601010'],
    ],
  ],
  'A.R. Rahman': [
    [
      ['3l7JaDIJmWMpvcJqhTJjrk', 'Hosanna', '#4e5555'],
      ['2eSrYpnCUjJmbVFR7A3nzZ', 'Azhagiye', '#9d0035'],
      ['7ppgtX3vb3Le5Xz38JRZVS', 'Aaromale', '#9d0035'],
    ],
    [
      ['6vZj02bcQqLTYRAi4jRkw7', 'Munbe Vaa', '#9f0000'],
      ['11Zn0MC2BxPA5TfH7N0Yh7', 'Mazhai Kuruvi', '#9d0035'],
    ],
    [
      ['7FEWG1bL31YAcnxJQvxJJO', 'Nenjukkule', '#9f0000'],
      ['0GACXVxLYDgcK8GDHkvJke', 'Innum Konjam Naeram', '#9d0035'],
    ],
  ],
} satisfies Record<string, [Song[], Song[], Song[]]>;
