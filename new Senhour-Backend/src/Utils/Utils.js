class Utils {
    constructor(app) {
        this.app = app;
    }
    formatDate(date) {
        let formats = {
          days: {
            0: "Sunday",
            1: "Monday",
            2: "Tuesday",
            3: "Wednesday",
            4: "Thursday",
            5: "Friday",
            6: "Saturday",
          },
          month: {
            0: "January",
            1: "February",
            2: "March",
            3: "April",
            4: "May",
            5: "June",
            6: "July",
            7: "August",
            8: "September",
            9: "October",
            10: "November",
            11: "December",
          },
          date: {
            1: "st",
            2: "nd",
            3: "rd",
            4: "th",
            5: "th",
            6: "th",
            7: "th",
            8: "th",
            9: "th",
            0: "th",
          },
        };
        let dayOfWeek = formats.days[date.getDay()];
        let dayOfMonth = date.getDate().toString();
        let month = formats.month[date.getMonth()];
        return `${dayOfWeek} ${dayOfMonth} ${month} | ${date.toLocaleTimeString(
          "en-US"
        )}`;
      }
     ProgessBar(color , width, height) {
        

           function roundRect(ctx, x, y, width, height, radius) {
                ctx.beginPath();
                ctx.moveTo(x + radius, y);
                ctx.lineTo(x + width - radius, y);
                ctx.arc(x+width-radius, y+radius, radius, -Math.PI/2, Math.PI/2, false);
                ctx.lineTo(x + radius, y + height);
                ctx.arc(x+radius, y+radius, radius, Math.PI/2, 3*Math.PI/2, false);
                ctx.closePath();
                ctx.fill();
            }
            
            function  progressLayerRect(ctx, x, y, width, height, radius) {
                ctx.save();
                // Define the shadows
                ctx.shadowOffsetX = 2;
                ctx.shadowOffsetY = 2;
                ctx.shadowBlur = 5;
                ctx.shadowColor = '#666';
             
                 // first grey layer
                ctx.fillStyle = 'rgba(189,189,189,1)';
                roundRect(ctx, x, y, width, height, radius);
                
                // second layer with gradient
                // remove the shadow
                ctx.shadowColor = 'rgba(0,0,0,0)';
                var lingrad = ctx.createLinearGradient(0,y+height,0,0);
                lingrad.addColorStop(0, 'rgba(255,255,255, 0.1)');
                lingrad.addColorStop(0.4, 'rgba(255,255,255, 0.7)');
                lingrad.addColorStop(1, 'rgba(255,255,255,0.4)');
                ctx.fillStyle = lingrad;
                roundRect(ctx, x, y, width, height, radius);
             
                ctx.restore();
            }
            
            function progressBarRect(ctx, x, y, width, height, radius, max) {
                // deplacement for chord drawing
                var offset = 0;
                ctx.beginPath();
                if (width<radius) {
                    offset = radius - Math.sqrt(Math.pow(radius,2)-Math.pow((radius-width),2));
                    // Left angle
                    var left_angle = Math.acos((radius - width) / radius);
                    ctx.moveTo(x + width, y+offset);
                    ctx.lineTo(x + width, y+height-offset);
                    ctx.arc(x + radius, y + radius, radius, Math.PI - left_angle, Math.PI + left_angle, false);
                }
                else if (width+radius>max) {
                    offset = radius - Math.sqrt(Math.pow(radius,2)-Math.pow((radius - (max-width)),2));
                    // Right angle
                    var right_angle = Math.acos((radius - (max-width)) / radius);
                    ctx.moveTo(x + radius, y);
                    ctx.lineTo(x + width, y);
                    ctx.arc(x+max-radius, y + radius, radius, -Math.PI/2, -right_angle, false);
                    ctx.lineTo(x + width, y+height-offset);
                    ctx.arc(x+max-radius, y + radius, radius, right_angle, Math.PI/2, false);
                    ctx.lineTo(x + radius, y + height);
                    ctx.arc(x+radius, y+radius, radius, Math.PI/2, 3*Math.PI/2, false);
                }
                else {
                    ctx.moveTo(x + radius, y);
                    ctx.lineTo(x + width, y);
                    ctx.lineTo(x + width, y + height);
                    ctx.lineTo(x + radius, y + height);
                    ctx.arc(x+radius, y+radius, radius, Math.PI/2, 3*Math.PI/2, false);
                }
                ctx.closePath();
                ctx.fill();
             
                // shadow on the right
                if (width<max-1) {
                    ctx.save();
                    ctx.shadowOffsetX = 1;
                    ctx.shadowBlur = 1;
                    ctx.shadowColor = '#666';
                    if (width+radius>max)
                        offset = offset+1;
                    ctx.fillRect(x+width,y+offset,1,total_height-offset*2);
                    ctx.restore();
                }
            }
            
            function progressText(ctx, x, y, width, height, radius, max) {
                ctx.save();
                ctx.fillStyle = 'white';
                var text = Math.floor(width/max*100)+"%";
                console.log(text)
                var text_width = ctx.measureText(text).width;
                var text_x = x+width-text_width-radius/2;
                if (width<=radius+text_width) {
                    text_x = x+radius/2;
                }
                ctx.fillText(text, text_x, y+22);
                ctx.restore();
            }
            
            
              var { Canvas } = require("canvas")
              var canvas = new Canvas() //document.createElement('canvas')
            
            
              // Define the size and position of indicator
              var i = 0;
              var res = 0;
              var context = null;
              var total_width = width || 300;
              var total_height = height || 34;
              var initial_x = 5;
              var initial_y = 5;
              var radius = total_height/2;
              var GlobalColor;
              canvas.width = total_width + initial_x*2
              canvas.height = total_height + initial_y*2
            
              canvas.progress = function draw(prog , text = false) {
                  // augment the length on 1 for every iteration
                  if(prog >= 1)
                    prog = 1
                  prog = Math.min(Math.max(prog, 0), 1)
                  var i = ~~(prog*total_width)
                  // Clear the layer
                  context.clearRect(initial_x-5,initial_y-5,total_width+15,total_height+15);
                  progressLayerRect(context, initial_x, initial_y, total_width, total_height, radius);
                  progressBarRect(context, initial_x, initial_y, i, total_height, radius, total_width);
                  if(text == 'true')  progressText(context, initial_x, initial_y, i, total_height, radius, total_width );
                  
                  // stop the animation when it reaches 100%
                  
                  if (i>=total_width) {
                      clearInterval(res);
                  }
                  
              }
            
             
              // Get the canvas element
              var elem = canvas
              // Check the canvas support with the help of browser
              if (!elem || !elem.getContext) {
                  throw Error('no canvas');
              }
            
              context = elem.getContext('2d');
              // Text’s font of the progress
            
              context.font = "16px Verdana";
              // Gradient of the progress 
            
              var progress_lingrad = context.createLinearGradient(0,initial_y+total_height,0,0);
                progress_lingrad.addColorStop(0, `${color}`);
                context.fillStyle = progress_lingrad;
        
              return canvas
            
    }

    
    hexToRgb(hex) {
    var result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? `(${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)})`: null
  }
  hexToHsl(hex, valuesOnly = false) {
    var result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    var r = parseInt(result[1], 16);
    var g = parseInt(result[2], 16);
    var b = parseInt(result[3], 16);
    var cssString = '';
    r /= 255, g /= 255, b /= 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b);
    var h, s, l = (max + min) / 2;
    if (max == min) {
      h = s = 0; // achromatic
    } else {
      var d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch(max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }
    
    h = Math.round(h * 360);
    s = Math.round(s * 100);
    l = Math.round(l * 100);
    
    cssString = h + ',' + s + '%,' + l + '%';
    cssString = !valuesOnly ? 'hsl(' + cssString + ')' : cssString;
    
    return cssString;
  }
  
  invertColor(hex) {
    if (hex.indexOf('#') === 0) {
        hex = hex.slice(1);
    }
    // convert 3-digit hex to 6-digits.
    if (hex.length === 3) {
        hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    }
    if (hex.length !== 6) {
        throw new Error('Invalid HEX color.');
    }
    // invert color components
    var r = (255 - parseInt(hex.slice(0, 2), 16)).toString(16),
        g = (255 - parseInt(hex.slice(2, 4), 16)).toString(16),
        b = (255 - parseInt(hex.slice(4, 6), 16)).toString(16);
    // pad each with zeros and return
    return this.padZero(r) + this.padZero(g) + this.padZero(b);
  }
  
  padZero(str, len) {
    len = len || 2;
    var zeros = new Array(len).join('0');
    return (zeros + str).slice(-len);
  }
  
  
  // pad a hexadecimal string with zeros if it needs it
  pad(number, length) {
    var str = '' + number;
    while (str.length < length) {
      str = '0' + str;
    }
    return str;
  }
  
  // convert a hex string into an object with red, green, blue numeric properties
  // '501214' => { red: 80, green: 18, blue: 20 }
  hexToRGB(colorValue) {
    return {
      red: parseInt(colorValue.substr(0, 2), 16),
      green: parseInt(colorValue.substr(2, 2), 16),
      blue: parseInt(colorValue.substr(4, 2), 16)
    }
  }
  
  // convert an integer to a 2-char hex string
  // for sanity, round it and ensure it is between 0 and 255
  // 43 => '2b'
  intToHex(rgbint) {
    return this.pad(Math.min(Math.max(Math.round(rgbint), 0), 255).toString(16), 2);
  }
  
  // convert one of our rgb color objects to a full hex color string
  // { red: 80, green: 18, blue: 20 } => '501214'
  rgbToHex(rgb) {
    return this.intToHex(rgb.red) + this.intToHex(rgb.green) + this.intToHex(rgb.blue);
  }
  
  // shade one of our rgb color objects to a distance of i*10%
  // ({ red: 80, green: 18, blue: 20 }, 1) => { red: 72, green: 16, blue: 18 }
  rgbShade(rgb, i) {
    return {
      red: rgb.red * (1 - 0.1 * i),
      green: rgb.green * (1 - 0.1 * i),
      blue: rgb.blue * (1 - 0.1 * i)
    }
  }
  
  // tint one of our rgb color objects to a distance of i*10%
  // ({ red: 80, green: 18, blue: 20 }, 1) => { red: 98, green: 42, blue: 44 }
  rgbTint(rgb, i) {
    return {
      red: rgb.red + (255 - rgb.red) * i * 0.1,
      green: rgb.green + (255 - rgb.green) * i * 0.1,
      blue: rgb.blue + (255 - rgb.blue) * i * 0.1
    }
  }
  
  // take a hex color string and produce a list of 10 tints or shades of that color
  // shadeOrTint should be either `rgbShade` or `rgbTint`, as defined above
  // this allows us to use `calculate` for both shade and tint
  calculate(colorValue, shadeOrTint) {
    var color = this.hexToRGB(colorValue);
    var shadeValues = [];
  
    for (var i = 0; i < 10; i++) {
      shadeValues[i] = this.rgbToHex(shadeOrTint(color, i));
    }
    return shadeValues;
  }
  
  // given a color value, return an array of ten shades in 10% increments
  calculateShades(colorValue) {
    return this.calculate(colorValue, this.rgbShade).concat("000000");
  }
  
  // given a color value, return an array of ten tints in 10% increments
  calculateTints(colorValue) {
    return this.calculate(colorValue, this.rgbTint).concat("ffffff");
  }


  
}

module.exports = Utils;